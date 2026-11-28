"use client";

import { useLinkStatus } from "next/link";
import type { IconType } from "react-icons";
import { Spinner } from "@/components/ui/spinner";

/** Must sit inside a <Link>: shows a spinner while that link's page is loading. */
export function LinkPending({ className }: { className?: string }) {
  const { pending } = useLinkStatus();
  return pending ? <Spinner size={14} className={className} /> : null;
}

/** An icon that turns into a spinner while its parent <Link> is loading. */
export function PendingIcon({ Icon, size }: { Icon: IconType; size: number }) {
  const { pending } = useLinkStatus();
  return pending ? <Spinner size={size - 2} /> : <Icon size={size} />;
}
