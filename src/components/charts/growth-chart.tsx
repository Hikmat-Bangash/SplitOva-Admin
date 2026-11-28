"use client";

import { useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Segmented } from "@/components/ui/segmented";
import type { DailyPoint } from "@/lib/types";
import { TooltipBox } from "./chart-tooltip";

const METRICS = {
  active: { label: "Active people", sub: "People who used the app each day", unit: "active people" },
  signups: { label: "New sign-ups", sub: "People who joined each day", unit: "new people" },
  expenses: { label: "Expenses added", sub: "Expenses added each day", unit: "expenses" },
} as const;
type Metric = keyof typeof METRICS;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const dayLabel = (day: string) => {
  const d = new Date(`${day}T00:00:00Z`);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};

export function GrowthChart({ daily, compact = false }: { daily: DailyPoint[]; compact?: boolean }) {
  const [metric, setMetric] = useState<Metric>("active");
  const m = METRICS[metric];
  const last = daily.at(-1)?.[metric] ?? 0;
  const ticks = daily.length > 1 ? [0, 0.25, 0.5, 0.75, 1].map((f) => daily[Math.round(f * (daily.length - 1))].day) : [];

  return (
    <div>
      {!compact && (
        <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-[14px] font-extrabold tracking-tight">Growth</h3>
            <p className="mt-0.5 text-[11.5px] font-medium text-mut">{m.sub}</p>
          </div>
          <Segmented
            size="sm"
            value={metric}
            onChange={setMetric}
            options={(Object.keys(METRICS) as Metric[]).map((k) => ({ value: k, label: METRICS[k].label }))}
          />
        </div>
      )}
      <div className={compact ? "h-[120px]" : "h-[260px] sm:h-[300px]"}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={daily} margin={{ top: 10, right: compact ? 6 : 28, left: compact ? 6 : -14, bottom: 0 }}>
            <defs>
              <linearGradient id={`fill-${metric}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--c1)" stopOpacity={0.28} />
                <stop offset="100%" stopColor="var(--c1)" stopOpacity={0} />
              </linearGradient>
            </defs>
            {!compact && <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 4" />}
            <XAxis
              dataKey="day"
              hide={compact}
              ticks={ticks}
              tickFormatter={dayLabel}
              tick={{ fill: "var(--mut)", fontSize: 10.5, fontWeight: 500 }}
              axisLine={{ stroke: "var(--line)" }}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              hide={compact}
              allowDecimals={false}
              tick={{ fill: "var(--mut)", fontSize: 10.5, fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
              width={44}
            />
            <Tooltip
              cursor={{ stroke: "var(--mut)", strokeDasharray: "3 3" }}
              content={({ active, payload }) =>
                active && payload?.length ? (
                  <TooltipBox
                    title={dayLabel(String(payload[0].payload.day))}
                    rows={[{ label: m.label, value: Number(payload[0].value).toLocaleString("en-IN") }]}
                  />
                ) : null
              }
            />
            <Area
              type="monotone"
              dataKey={metric}
              stroke="var(--c1)"
              strokeWidth={2}
              fill={`url(#fill-${metric})`}
              activeDot={{ r: 5, fill: "var(--c1)", stroke: "var(--card)", strokeWidth: 2 }}
              dot={false}
              isAnimationActive={false}
              label={
                compact
                  ? undefined
                  : ({ index, x, y }: { index?: number; x?: number | string; y?: number | string }) =>
                      index === daily.length - 1 ? (
                        <text x={Number(x) + 8} y={Number(y) + 4} fill="var(--tx)" fontSize={12} fontWeight={800}>
                          {last}
                        </text>
                      ) : null
              }
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
