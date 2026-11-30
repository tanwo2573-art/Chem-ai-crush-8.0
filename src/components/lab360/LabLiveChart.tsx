/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

interface ChartPoint {
  x: number;
  y: number;
}

interface LabLiveChartProps {
  titleKk: string;
  xLabelKk: string;
  yLabelKk: string;
  yMin: number;
  yMax: number;
  points: ChartPoint[];
  accentColor?: string;
}

export function LabLiveChart({
  titleKk,
  xLabelKk,
  yLabelKk,
  yMin,
  yMax,
  points,
  accentColor = '#0891B2',
}: LabLiveChartProps) {
  const width = 380;
  const height = 165;
  const padL = 40;
  const padR = 14;
  const padT = 16;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxX = Math.max(5, points[points.length - 1]?.x ?? 5);
  const toSvgX = (val: number) => padL + (val / maxX) * plotW;
  const toSvgY = (val: number) => {
    const ratio = (val - yMin) / Math.max(1, yMax - yMin);
    return padT + plotH - Math.max(0, Math.min(1, ratio)) * plotH;
  };

  const polyline = points.map((p) => `${toSvgX(p.x).toFixed(1)},${toSvgY(p.y).toFixed(1)}`).join(' ');
  const yTicks = [yMin, Math.round((yMin + yMax) / 2), yMax];

  return (
    <div className="bg-[#FAF9FE] border border-[#E5DDF7] rounded-xl p-3 space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-[#2E1065]">{titleKk}</span>
        <span className="font-mono text-[#6B5B8D]">{yLabelKk} / {xLabelKk}</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto"
        role="img"
        aria-label={titleKk}
      >
        {yTicks.map((t) => {
          const sy = toSvgY(t);
          return (
            <g key={t}>
              <line x1={padL} y1={sy} x2={width - padR} y2={sy} stroke="#E5DDF7" strokeDasharray="3 3" />
              <text x={padL - 6} y={sy + 4} textAnchor="end" fontSize="10" fill="#6B5B8D" fontFamily="monospace">
                {t}
              </text>
            </g>
          );
        })}
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#C4B5FD" strokeWidth="1.5" />
        <line x1={padL} y1={padT + plotH} x2={width - padR} y2={padT + plotH} stroke="#C4B5FD" strokeWidth="1.5" />

        {points.length > 1 && (
          <polyline
            fill="none"
            stroke={accentColor}
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={polyline}
          />
        )}

        {points.map((p, i) => (
          <circle
            key={`${p.x}-${i}`}
            cx={toSvgX(p.x)}
            cy={toSvgY(p.y)}
            r={i === points.length - 1 ? 4 : 2.5}
            fill={i === points.length - 1 ? '#4C1D95' : accentColor}
          />
        ))}

        <text x={padL + plotW / 2} y={height - 6} textAnchor="middle" fontSize="10" fill="#5B4D7A">
          {xLabelKk} (0 – {maxX})
        </text>
      </svg>
    </div>
  );
}
