import React from 'react';

interface GaugeArcProps {
  value: number; // 0–100
  size?: number;
  label?: string;
}

export const GaugeArc: React.FC<GaugeArcProps> = ({ value, size = 140, label = 'SOC' }) => {
  const strokeWidth = 10;
  const dotR = 5;
  const padding = strokeWidth / 2 + dotR + 2;

  const r = (size / 2) - padding - 2;
  const cx = size / 2;
  // Shift center down slightly so the open end of the arc is near the bottom
  const cy = size / 2 + r * 0.18;

  // Arc spans 240° from lower-left (-210° trig) to lower-right (30° trig).
  // Using strokeDasharray avoids large-arc-flag flipping which caused the
  // "rotation outside boundary" bug when SOC crossed 75%.
  const circumference = 2 * Math.PI * r;
  const sweepFraction = 240 / 360; // 2/3 of the circle
  const arcLen = circumference * sweepFraction;

  // A circle's stroke starts at 3 o'clock and a dash cannot wrap past its end, so rotate
  // the circle itself to put the start at the lower left (150° clockwise from 3 o'clock).
  const arcTransform = `rotate(150 ${cx} ${cy})`;

  // Background: full 240° arc
  const bgDash = `${arcLen} ${circumference}`;
  // Foreground: value% of the 240° arc, no flipping flag ever
  const fgLen = arcLen * (Math.max(0, Math.min(100, value)) / 100);
  const fgDash = `${fgLen} ${circumference}`;

  const color = value > 20 ? '#00FF88' : value > 10 ? '#FFB800' : '#FF3B3B';

  // Compute indicator dot position (tip of the foreground arc)
  const currentAngle = -210 + (value / 100) * 240; // trig degrees
  const dotX = cx + r * Math.cos((currentAngle * Math.PI) / 180);
  const dotY = cy + r * Math.sin((currentAngle * Math.PI) / 180);

  // SVG height: enough to contain the arc + stroke + dot below center
  const svgH = cy + r * Math.sin((30 * Math.PI) / 180) + padding + 2;

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={svgH} style={{ overflow: 'hidden' }}>
        {/* Background arc */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="#1A2740"
          strokeWidth={strokeWidth}
          strokeDasharray={bgDash}
          transform={arcTransform}
          strokeLinecap="round"
        />
        {/* Value arc — uses dasharray so large-arc-flag never flips */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={fgDash}
          transform={arcTransform}
          strokeLinecap="round"
          style={{
            filter: `drop-shadow(0 0 6px ${color}80)`,
            transition: 'stroke-dasharray 0.35s ease, stroke 0.3s ease, filter 0.3s ease',
          }}
        />
        {/* Indicator dot at arc tip */}
        {value > 1 && value < 99.5 && (
          <circle
            cx={dotX}
            cy={dotY}
            r={dotR}
            fill={color}
            style={{
              filter: `drop-shadow(0 0 5px ${color})`,
              transition: 'cx 0.35s ease, cy 0.35s ease, fill 0.3s ease',
            }}
          />
        )}
        {/* Center value */}
        <text
          x={cx}
          y={cy + 8}
          textAnchor="middle"
          style={{ fontFamily: 'JetBrains Mono', fontSize: 28, fontWeight: 600, fill: color,
                   transition: 'fill 0.3s ease' }}
        >
          {Math.round(value)}%
        </text>
        <text
          x={cx}
          y={cy + 24}
          textAnchor="middle"
          style={{ fontFamily: 'DM Sans', fontSize: 11, fill: 'var(--text-secondary)' }}
        >
          {label}
        </text>
      </svg>
    </div>
  );
};
