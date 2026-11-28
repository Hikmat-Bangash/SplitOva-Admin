import { PiUserBold } from "react-icons/pi";
import { avatarColor, initials } from "@/lib/format";
import { cn } from "./cn";

export type AvatarUser = { id: string; full_name: string; avatar_url?: string | null; deleted?: boolean } | null;

export function Avatar({ user, size = 36, className }: { user: AvatarUser | undefined; size?: number; className?: string }) {
  const style = { width: size, height: size, fontSize: Math.max(9, Math.round(size * 0.34)) };
  if (!user || user.deleted) {
    return (
      <span className={cn("inline-grid shrink-0 place-items-center rounded-full bg-chip align-middle text-mut", className)} style={style}>
        <PiUserBold size={Math.round(size * 0.45)} />
      </span>
    );
  }
  if (user.avatar_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.avatar_url}
        alt=""
        referrerPolicy="no-referrer"
        className={cn("inline-block shrink-0 rounded-full object-cover align-middle", className)}
        style={style}
      />
    );
  }
  return (
    <span
      className={cn("inline-grid shrink-0 place-items-center rounded-full align-middle font-bold leading-none text-white", className)}
      style={{ ...style, background: avatarColor(user.id) }}
    >
      {initials(user.full_name)}
    </span>
  );
}
