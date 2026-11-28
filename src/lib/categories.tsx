import type { IconType } from "react-icons";
import {
  PiAirplaneTiltFill,
  PiConfettiFill,
  PiDotsThreeCircleFill,
  PiForkKnifeFill,
  PiHouseLineFill,
  PiLightningFill,
  PiShoppingBagFill,
  PiShoppingCartFill,
} from "react-icons/pi";
import type { Category as CategoryKey } from "./types";

export type Category = {
  key: CategoryKey;
  label: string;
  Icon: IconType;
  color: string;
};

export const CATEGORIES: Category[] = [
  { key: "food", label: "Food", Icon: PiForkKnifeFill, color: "#F43F5E" },
  { key: "groceries", label: "Groceries", Icon: PiShoppingCartFill, color: "#10B981" },
  { key: "travel", label: "Travel", Icon: PiAirplaneTiltFill, color: "#3B82F6" },
  { key: "fun", label: "Fun", Icon: PiConfettiFill, color: "#A855F7" },
  { key: "bills", label: "Bills", Icon: PiLightningFill, color: "#F59E0B" },
  { key: "shopping", label: "Shopping", Icon: PiShoppingBagFill, color: "#EC4899" },
  { key: "rent", label: "Rent", Icon: PiHouseLineFill, color: "#0EA5E9" },
  { key: "other", label: "Other", Icon: PiDotsThreeCircleFill, color: "#64748B" },
];

export function category(key: string): Category {
  return CATEGORIES.find((c) => c.key === key) ?? CATEGORIES[CATEGORIES.length - 1];
}

export function CategoryIcon({
  cat,
  size = 36,
  className = "",
}: {
  cat: string;
  size?: number;
  className?: string;
}) {
  const c = category(cat);
  return (
    <div
      className={`grid shrink-0 place-items-center rounded-[11px] ${className}`}
      style={{
        width: size,
        height: size,
        background: `color-mix(in srgb, ${c.color} 15%, transparent)`,
        color: c.color,
      }}
    >
      <c.Icon size={Math.round(size * 0.5)} />
    </div>
  );
}
