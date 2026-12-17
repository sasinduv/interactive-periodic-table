import type { FC } from 'react';

interface BohrModelProps {
  atomicNumber: number;
  symbol: string;
  shells: number[];
  size?: number;
}

export const BohrModel: FC<BohrModelProps> = ({
  atomicNumber,
  symbol,
  shells,
  size = 136,
}) => {
  const center = size / 2;
  const nucleusRadius = 14;
  const outerMaxRadius = center - 8;
  const shellStep =
    shells.length > 0 ? (outerMaxRadius - nucleusRadius - 8) / shells.length : 0;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={`Bohr shell model for ${symbol}: ${shells.join(', ')} electrons per shell`}
    >
      {/* Concentric electron shells */}
      {shells.map((electronCount, shellIdx) => {
        const isValence = shellIdx === shells.length - 1;
        const radius = nucleusRadius + 8 + (shellIdx + 1) * shellStep;
        const dotRadius = shells.length >= 6 ? 2.1 : 2.9;

        return (
          <g key={shellIdx}>
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={isValence ? '#7c3aed' : '#cbd5e1'}
              strokeWidth={isValence ? 1.4 : 0.9}
              strokeDasharray={isValence ? undefined : '2 2'}
            />
            {Array.from({ length: electronCount }).map((_, eIdx) => {
              const angle = (2 * Math.PI * eIdx) / electronCount - Math.PI / 2;
              const cx = center + radius * Math.cos(angle);
              const cy = center + radius * Math.sin(angle);
              return (
                <circle
                  key={eIdx}
                  cx={cx}
                  cy={cy}
                  r={isValence ? dotRadius + 0.6 : dotRadius}
                  fill={isValence ? '#7c3aed' : '#64748b'}
                />
              );
            })}
          </g>
        );
      })}

      {/* Nucleus */}
      <circle cx={center} cy={center} r={nucleusRadius} fill="#0ea5e9" />
      <text
        x={center}
        y={center + 3.5}
        textAnchor="middle"
        fill="#ffffff"
        fontSize="10"
        fontWeight="700"
      >
        +{atomicNumber}
      </text>
    </svg>
  );
};