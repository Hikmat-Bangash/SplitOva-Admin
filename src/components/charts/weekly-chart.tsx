"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { rs, rsCompact } from "@/lib/format";
import type { Overview } from "@/lib/types";
import { TooltipBox } from "./chart-tooltip";
import { dayLabel } from "./growth-chart";

export function WeeklyChart({ weekly }: { weekly: Overview["weekly"] }) {
  return (
    <div className="h-[220px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={weekly} margin={{ top: 6, right: 4, left: -6, bottom: 0 }} barGap={2} barCategoryGap="22%">
          <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 4" />
          <XAxis
            dataKey="week_start"
            tickFormatter={dayLabel}
            interval={2}
            tick={{ fill: "var(--mut)", fontSize: 10.5, fontWeight: 500 }}
            axisLine={{ stroke: "var(--line)" }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v: number) => rsCompact(v).replace("Rs ", "")}
            tick={{ fill: "var(--mut)", fontSize: 10.5, fontWeight: 500 }}
            axisLine={false}
            tickLine={false}
            width={50}
          />
          <Tooltip
            cursor={{ fill: "var(--sel)" }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <TooltipBox
                  title={`Week of ${dayLabel(String(payload[0].payload.week_start))}`}
                  rows={[
                    { label: "Spent", value: rs(Number(payload[0].payload.spent)), color: "var(--c1)" },
                    { label: "Paid back", value: rs(Number(payload[0].payload.paid_back)), color: "var(--c2)" },
                  ]}
                />
              ) : null
            }
          />
          <Bar dataKey="spent" fill="var(--c1)" radius={[4, 4, 0, 0]} maxBarSize={14} isAnimationActive={false} />
          <Bar dataKey="paid_back" fill="var(--c2)" radius={[4, 4, 0, 0]} maxBarSize={14} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WeeklyLegend() {
  return (
    <div className="flex gap-3 text-[11.5px] font-semibold text-mut">
      <span className="flex items-center gap-1.5">
        <i className="h-2.5 w-2.5 rounded-[3px] bg-c1" /> Spent
      </span>
      <span className="flex items-center gap-1.5">
        <i className="h-2.5 w-2.5 rounded-[3px] bg-c2" /> Paid back
      </span>
    </div>
  );
}
