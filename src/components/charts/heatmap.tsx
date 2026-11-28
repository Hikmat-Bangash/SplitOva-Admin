import type { Overview } from "@/lib/types";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const BLOCKS = ["12a", "3a", "6a", "9a", "12p", "3p", "6p", "9p"];
const BLOCK_RANGE = ["12–3 am", "3–6 am", "6–9 am", "9 am–12 pm", "12–3 pm", "3–6 pm", "6–9 pm", "9 pm–12 am"];
const LEVELS = ["var(--h1)", "var(--h2)", "var(--h3)", "var(--h4)", "var(--h5)"];

/** When people add expenses: weekday × 3-hour block, Pakistan time. One-hue ramp. */
export function Heatmap({ data }: { data: Overview["heat"] }) {
  const grid = new Map(data.map((d) => [`${d.dow}|${d.block}`, Number(d.count)]));
  const max = Math.max(0, ...grid.values());
  const busiest = data.reduce<Overview["heat"][number] | null>((b, d) => (!b || d.count > b.count ? d : b), null);
  const level = (n: number) => (n === 0 || max === 0 ? 0 : Math.min(4, Math.ceil((n / max) * 4)));

  return (
    <div>
      <div className="grid grid-cols-[30px_repeat(8,1fr)] gap-[3px] text-[10px] font-semibold text-mut">
        {DAYS.map((day, r) => (
          <div key={day} className="contents">
            <span className="flex items-center">{day}</span>
            {BLOCKS.map((_, c) => {
              const n = grid.get(`${r + 1}|${c}`) ?? 0;
              const l = level(n);
              return (
                <span
                  key={c}
                  title={`${day} ${BLOCK_RANGE[c]}: ${n} expenses`}
                  className="h-5 rounded-[5px]"
                  style={{ background: LEVELS[l], opacity: n === 0 ? 0.55 : 1 }}
                />
              );
            })}
          </div>
        ))}
        <span />
        {BLOCKS.map((b) => (
          <span key={b} className="pt-1 text-center">
            {b}
          </span>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[10.5px] font-semibold text-mut">
        Fewer
        <span className="flex gap-[3px]">
          {LEVELS.map((c) => (
            <i key={c} className="h-2.5 w-3.5 rounded-[3px]" style={{ background: c }} />
          ))}
        </span>
        More
        {busiest && busiest.count > 0 && (
          <span>
            · busiest: <b className="text-tx">{DAYS[busiest.dow - 1]} {BLOCK_RANGE[busiest.block]}</b>
          </span>
        )}
      </div>
    </div>
  );
}
