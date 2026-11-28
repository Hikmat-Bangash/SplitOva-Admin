import { CommandSearch } from "@/components/shell/command-search";
import { Dock } from "@/components/shell/dock";
import { MoreSheet } from "@/components/shell/more-sheet";
import { Sidebar } from "@/components/shell/sidebar";
import { TopBar } from "@/components/shell/topbar";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getNavCounts } from "@/lib/data/queries";

export default async function AdminLayout({ children }: LayoutProps<"/">) {
  const admin = await requireAdmin();
  const counts = await getNavCounts();
  return (
    <div className="flex min-h-dvh bg-bg">
      <Sidebar admin={admin} counts={counts} />
      <div className="min-w-0 flex-1">
        <TopBar counts={counts} />
        <main className="mx-auto w-full max-w-[1400px] pb-28 lg:px-8 lg:pb-12">{children}</main>
      </div>
      <Dock counts={counts} />
      <MoreSheet admin={admin} />
      <CommandSearch />
      <ConfirmDialog />
    </div>
  );
}
