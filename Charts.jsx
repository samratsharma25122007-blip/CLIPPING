import { useEffect, useRef, useState } from 'react';
import { compact } from '../lib/format';

function useWidth() {
  const ref = useRef(null); const [w, setW] = useState(600);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width)); ro.observe(ref.current); return () => ro.disconnect();
  }, []);
  return [ref, w];
}

/** Area chart drawn at real pixel width. data: [{label, value}] */
export function AreaChart({ data, height = 220, unit = '' }) {
  const [ref, W] = useWidth();
  const H = height, pl = 44, pr = 12, pt = 12, pb = 28;
  const max = Math.max(1, ...data.map((d) => d.value)) * 1.1;
  const x = (i) => pl + (i * (W - pl - pr)) / Math.max(1, data.length - 1);
  const y = (v) => pt + (H - pt - pb) * (1 - v / max);
  const line = data.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d.value)}`).join('');
  const area = `${line}L${x(data.length - 1)},${H - pb}L${x(0)},${H - pb}Z`;
  const ticks = [0, 0.5, 1].map((f) => max * f / 1.1);
  const every = W < 520 ? Math.ceil(data.length / 4) : Math.ceil(data.length / 8);
  return (
    <div ref={ref} className="w-full" style={{ height: H }}>
      <svg width={W} height={H} className="block">
        <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2563EB" stopOpacity=".45" /><stop offset="1" stopColor="#2563EB" stopOpacity="0" /></linearGradient></defs>
        {ticks.map((t, i) => <g key={i}><line x1={pl} x2={W - pr} y1={y(t)} y2={y(t)} stroke="#334155" strokeDasharray="3 4" /><text x={pl - 8} y={y(t) + 4} fill="#94A3B8" fontSize="11" textAnchor="end">{compact(t)}{unit}</text></g>)}
        <path d={area} fill="url(#ag)" />
        <path d={line} fill="none" stroke="#60A5FA" strokeWidth="2.5" strokeLinejoin="round" />
        {data.map((d, i) => (i % every === 0 || i === data.length - 1) && <text key={i} x={x(i)} y={H - 8} fill="#94A3B8" fontSize="11" textAnchor="middle">{d.label}</text>)}
        <circle cx={x(data.length - 1)} cy={y(data[data.length - 1]?.value || 0)} r="4.5" fill="#60A5FA" stroke="#111827" strokeWidth="2" />
      </svg>
    </div>
  );
}

/** Horizontal bars as HTML rows. rows: [{label, value, display, color}] */
export function BarRows({ rows }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="space-y-3">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="flex justify-between text-sm mb-1"><span className="text-muted">{r.label}</span><span className="font-semibold whitespace-nowrap">{r.display ?? compact(r.value)}</span></div>
          <div className="h-2.5 rounded-full bg-bg overflow-hidden"><div className="h-full rounded-full" style={{ width: `${(r.value / max) * 100}%`, background: r.color || '#2563EB' }} /></div>
        </div>
      ))}
    </div>
  );
}

/** One stacked bar for view status split. */
export function StackBar({ parts }) {
  const total = parts.reduce((t, p) => t + p.value, 0) || 1;
  return (
    <div>
      <div className="flex h-3 rounded-full overflow-hidden bg-bg">{parts.map((p) => <div key={p.label} style={{ width: `${(p.value / total) * 100}%`, background: p.color }} title={p.label} />)}</div>
      <div className="flex flex-wrap gap-x-5 gap-y-2 mt-3 text-sm">{parts.map((p) => <span key={p.label} className="inline-flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: p.color }} /><span className="text-muted">{p.label}</span><b>{compact(p.value)}</b></span>)}</div>
    </div>
  );
}
