import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { resolveRole } from "@/lib/auth/role";
import { COOKIE_NAME, DEMO, supabaseKey, supabaseUrl } from "@/lib/env";
import { missingServerEnv } from "@/lib/setup";

const PUBLIC_PATHS = ["/login", "/auth"];

function redirectTo(request: NextRequest, response: NextResponse, pathname: string, params: Record<string, string> = {}) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const redirect = NextResponse.redirect(url);
  for (const c of response.cookies.getAll()) redirect.cookies.set(c);
  return redirect;
}

export async function proxy(request: NextRequest) {
  if (DEMO) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl(), supabaseKey(), {
    cookieOptions: { name: COOKIE_NAME },
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
        for (const [k, v] of Object.entries(headers ?? {})) response.headers.set(k, v);
      },
    },
  });

  // Refreshes the session cookie if needed. Must run before any redirect decision.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p + "/"));

  if (!user) return isPublic ? response : redirectTo(request, response, "/login");

  // Without the service key nobody can be checked: say so instead of "not an admin".
  if (missingServerEnv(process.env).includes("SUPABASE_SERVICE_ROLE_KEY")) {
    return isPublic ? response : redirectTo(request, response, "/login", { error: "setup" });
  }

  const role = await resolveRole(user.id, user.email).catch(() => null);
  if (!role) {
    if (pathname === "/login") return response;
    if (pathname.startsWith("/auth")) return response;
    // Signed in with Google, but not an admin: drop the session and say so.
    await supabase.auth.signOut();
    return redirectTo(request, response, "/login", { error: "not_admin" });
  }

  if (pathname === "/login") return redirectTo(request, response, "/");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
