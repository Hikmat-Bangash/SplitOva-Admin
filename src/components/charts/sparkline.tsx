/** Tiny trend line for KPI tiles. Pure SVG, renders on the server. */
export function Sparkline({ values, height = 30, className }: { values: number[]; height?: number; className?: string }) {
  const W = 120;
  if (values.length < 2) return <div style={{ height }} className={className} />;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const x = (i: number) => 2 + (i * (W - 4)) / (values.length - 1);
  const y = (v: number) => 3 + (height - 6) * (1 - (v - min) / (max - min || 1));
  const d = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const last = values.length - 1;
  return (
    <svg viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" className={className} style={{ height, width: "100%" }} aria-hidden>
      <path d={d} fill="none" stroke="var(--c1)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <circle cx={x(last)} cy={y(values[last])} r={2.6} fill="var(--c1)" />
    </svg>
  );
}
