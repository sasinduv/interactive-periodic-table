import type { FC } from 'react';

interface IonizationChartProps {
  energies: number[];
  symbol: string;
}

export const IonizationChart: FC<IonizationChartProps> = ({ energies, symbol }) => {
  if (energies.length === 0) return null;

  const shown = energies.slice(0, 12);
  const maxLog = Math.max(...shown.map((v) => Math.log10(v)), 1);
  const width = 560;
  const height = 190;
  const padLeft = 18;
  const padBottom = 26;
  const plotW = width - padLeft * 2;
  const plotH = height - padBottom - 20;
  const barGap = 6;
  const barW = Math.max(14, (plotW - barGap * (shown.length - 1)) / shown.length);

  return (
    <div className="ie-chart-wrap">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="ie-chart-svg"
        role="img"
        aria-label={`Successive ionization energies for ${symbol} on a log10 scale`}
      >
        {shown.map((val, i) => {
          const h = Math.max(6, (Math.log10(val) / maxLog) * plotH);
          const x = padLeft + i * (barW + barGap);
          const y = 14 + plotH - h;
          return (
            <g key={i}>
              <rect
                x={x}
                y={y}
                width={barW}
                height={h}
                rx={4}
                fill={i === 0 ? '#2563eb' : '#6366f1'}
              >
                <title>{`IE${i + 1}: ${val.toLocaleString()} kJ/mol`}</title>
              </rect>
              <text
                x={x + barW / 2}
                y={y - 4}
                textAnchor="middle"
                fontSize="8.5"
                fill="#334155"
              >
                {val >= 10000 ? `${(val / 1000).toFixed(0)}k` : Math.round(val)}
              </text>
              <text
                x={x + barW / 2}
                y={height - 8}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="600"
                fill="#475569"
              >
                IE{i + 1}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="chart-caption">
        Log<sub>10</sub> scale (kJ/mol). Sharp vertical jumps indicate breaking into a stable inner electron shell.
      </p>
    </div>
  );
};