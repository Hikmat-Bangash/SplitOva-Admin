import type { IconType } from "react-icons";
import {
  PiChatCenteredTextFill,
  PiChatCenteredTextLight,
  PiGearSixFill,
  PiGearSixLight,
  PiLightbulbFilamentFill,
  PiLightbulbFilamentLight,
  PiMegaphoneFill,
  PiMegaphoneLight,
  PiReceiptFill,
  PiReceiptLight,
  PiShieldCheckFill,
  PiShieldCheckLight,
  PiSquaresFourFill,
  PiSquaresFourLight,
  PiUsersFourFill,
  PiUsersFourLight,
  PiUsersThreeFill,
  PiUsersThreeLight,
} from "react-icons/pi";

export type NavCounts = { new_requests: number; new_feedback: number };

export type NavItem = {
  href: string;
  label: string;
  short?: string;
  Icon: IconType;
  IconOn: IconType;
  section?: "main" | "talk" | "safety";
  badge?: keyof NavCounts;
};

export const NAV: NavItem[] = [
  { href: "/", label: "Overview", Icon: PiSquaresFourLight, IconOn: PiSquaresFourFill, section: "main" },
  { href: "/users", label: "Users", Icon: PiUsersThreeLight, IconOn: PiUsersThreeFill, section: "main" },
  { href: "/groups", label: "Groups", Icon: PiUsersFourLight, IconOn: PiUsersFourFill, section: "main" },
  { href: "/money", label: "Money", Icon: PiReceiptLight, IconOn: PiReceiptFill, section: "main" },
  {
    href: "/requests",
    label: "Feature requests",
    short: "Requests",
    Icon: PiLightbulbFilamentLight,
    IconOn: PiLightbulbFilamentFill,
    section: "talk",
    badge: "new_requests",
  },
  {
    href: "/feedback",
    label: "Feedback",
    Icon: PiChatCenteredTextLight,
    IconOn: PiChatCenteredTextFill,
    section: "talk",
    badge: "new_feedback",
  },
  { href: "/announcements", label: "Announcements", Icon: PiMegaphoneLight, IconOn: PiMegaphoneFill, section: "talk" },
  { href: "/audit", label: "Audit log", Icon: PiShieldCheckLight, IconOn: PiShieldCheckFill, section: "safety" },
  { href: "/settings", label: "Settings", Icon: PiGearSixLight, IconOn: PiGearSixFill, section: "safety" },
];

/** Phone dock: four pages + More. */
export const DOCK = ["/", "/users", "/requests", "/feedback"];

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
}
