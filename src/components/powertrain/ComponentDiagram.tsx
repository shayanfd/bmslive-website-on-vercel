import React from 'react';

export type DiagramId =
  | 'charger_port' | 'obc' | 'dc_port' | 'dc_contactor'
  | 'battery_pack' | 'bms' | 'contactor'
  | 'inverter' | 'motor' | 'gearbox'
  | 'dc_dc' | 'lv_bus' | 'thermal';

// ── Shared helpers ────────────────────────────────────────────────

function DiagramSvg({ h = 160, title, children }: { h?: number; title?: string; children: React.ReactNode }) {
  return (
    <svg viewBox={`0 0 260 ${h}`} width="100%" style={{ display: 'block', background: '#06090F', borderRadius: 6 }}>
      <defs>
        <marker id="cd-d"  markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 Z" fill="#2A4A6A" /></marker>
        <marker id="cd-g"  markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 Z" fill="#00994D" /></marker>
        <marker id="cd-b"  markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 Z" fill="#1E80AA" /></marker>
        <marker id="cd-a"  markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 Z" fill="#A07800" /></marker>
        <marker id="cd-p"  markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 Z" fill="#7A5AAA" /></marker>
        <marker id="cd-c"  markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 Z" fill="#0A9FAA" /></marker>
        <marker id="cd-r"  markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 Z" fill="#CC3B3B" /></marker>
        <marker id="cd-pk" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 Z" fill="#D46090" /></marker>
      </defs>
      {title && (
        <text x={130} y={11} textAnchor="middle" fill="#2A4A6A" fontSize={7} fontFamily="JetBrains Mono" letterSpacing="0.1em">
          {title}
        </text>
      )}
      {children}
    </svg>
  );
}

function Blk({ x, y, w, h, label, sub, color = '#2A4A6A', fill = '#0A1420' }: {
  x: number; y: number; w: number; h: number;
  label: string; sub?: string; color?: string; fill?: string;
}) {
  const cx = x + w / 2, cy = y + h / 2;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={4} fill={fill} stroke={color} strokeWidth={1} />
      <text x={cx} y={cy - (sub ? 5 : 0)} textAnchor="middle" dominantBaseline="middle"
        fill="#C8D8E8" fontSize={9} fontFamily="DM Sans" fontWeight="600">{label}</text>
      {sub && (
        <text x={cx} y={cy + 8} textAnchor="middle" dominantBaseline="middle"
          fill={color} fontSize={7} fontFamily="JetBrains Mono">{sub}</text>
      )}
    </g>
  );
}

function Arr({ x1, y1, x2, y2, color = '#2A4A6A', mrk = 'cd-d', dashed, label }: {
  x1: number; y1: number; x2: number; y2: number;
  color?: string; mrk?: string; dashed?: boolean; label?: string;
}) {
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={1}
        strokeDasharray={dashed ? '3 2' : undefined} markerEnd={`url(#${mrk})`} />
      {label && (
        <text x={(x1 + x2) / 2} y={Math.min(y1, y2) - 3} textAnchor="middle"
          fill={color} fontSize={6.5} fontFamily="JetBrains Mono">{label}</text>
      )}
    </g>
  );
}

// ── 1. Battery Pack ───────────────────────────────────────────────

function BatteryPackDiagram() {
  return (
    <DiagramSvg title="CELL → MODULE → PACK  ARCHITECTURE">
      {/* CELL column */}
      {[0, 1, 2].map(i => (
        <g key={i}>
          <rect x={10} y={26 + i * 36} width={34} height={26} rx={3} fill="#001508" stroke="#00FF88" strokeWidth={1} />
          <rect x={19} y={22 + i * 36} width={10} height={4} rx={1} fill="#FF3B3B" />
          <rect x={15} y={52 + i * 36} width={14} height={4} rx={1} fill="#38BDF8" />
          <text x={27} y={39 + i * 36} textAnchor="middle" dominantBaseline="middle"
            fill="#00FF88" fontSize={8} fontFamily="JetBrains Mono">3.6V</text>
        </g>
      ))}
      <text x={27} y={148} textAnchor="middle" fill="#2A5A3A" fontSize={7} fontFamily="DM Sans">CELL</text>

      <Arr x1={46} y1={76} x2={66} y2={76} />

      {/* MODULE box (4S2P) */}
      <rect x={68} y={18} width={74} height={122} rx={4} fill="#000C05" stroke="#00994D" strokeWidth={1} strokeDasharray="4 2" />
      <text x={105} y={29} textAnchor="middle" fill="#00994D" fontSize={7.5} fontFamily="JetBrains Mono">4S2P</text>
      {[0,1,2,3].map(col => [0,1].map(row => (
        <rect key={`${col}${row}`} x={74 + col*16} y={36 + row*44} width={11} height={34} rx={2}
          fill="#001508" stroke="#00994D44" strokeWidth={0.8} />
      )))}
      <text x={105} y={128} textAnchor="middle" fill="#00994D" fontSize={8} fontFamily="JetBrains Mono">14.4V</text>
      <text x={105} y={148} textAnchor="middle" fill="#2A5A3A" fontSize={7} fontFamily="DM Sans">MODULE</text>

      <Arr x1={144} y1={76} x2={162} y2={76} />

      {/* PACK box */}
      <rect x={164} y={10} width={88} height={130} rx={5} fill="#000C05" stroke="#00FF88" strokeWidth={1.5} />
      <text x={208} y={26} textAnchor="middle" fill="#00FF88" fontSize={8} fontFamily="JetBrains Mono">96S1P</text>
      <text x={208} y={72} textAnchor="middle" fill="#00FF88" fontSize={17} fontFamily="Space Grotesk" fontWeight="700">400V</text>
      <text x={208} y={88} textAnchor="middle" fill="#00994D" fontSize={9} fontFamily="JetBrains Mono">~80 kWh</text>
      <rect x={178} y={98} width={60} height={20} rx={3} fill="#001508" stroke="#00664444" strokeWidth={1} />
      <text x={208} y={108} textAnchor="middle" dominantBaseline="middle"
        fill="#006644" fontSize={8} fontFamily="DM Sans" fontWeight="600">BMS inside</text>
      <text x={208} y={148} textAnchor="middle" fill="#2A5A3A" fontSize={7} fontFamily="DM Sans">PACK</text>
    </DiagramSvg>
  );
}

// ── 2. BMS ────────────────────────────────────────────────────────

function BmsDiagram() {
  return (
    <DiagramSvg title="BATTERY  MANAGEMENT  SIGNAL  FLOW">
      {/* Cell inputs */}
      {[0,1,2,3,4].map(i => (
        <g key={i}>
          <rect x={8} y={22 + i*22} width={24} height={14} rx={2} fill="#001508" stroke="#00FF8844" strokeWidth={0.8} />
          <text x={20} y={29 + i*22} textAnchor="middle" dominantBaseline="middle"
            fill="#006644" fontSize={6.5} fontFamily="JetBrains Mono">C{i+1}</text>
          <line x1={32} y1={29 + i*22} x2={60} y2={66} stroke="#00664430" strokeWidth={0.7} />
        </g>
      ))}
      <text x={8} y={138} textAnchor="middle" fill="#2A4A3A" fontSize={6.5} fontFamily="JetBrains Mono">NTC×8</text>
      <line x1={20} y1={135} x2={60} y2={95} stroke="#2A5A6A44" strokeWidth={0.7} strokeDasharray="2 2" />

      {/* AFE IC */}
      <rect x={60} y={28} width={52} height={90} rx={4} fill="#001508" stroke="#00CC66" strokeWidth={1} />
      <text x={86} y={46} textAnchor="middle" fill="#00CC66" fontSize={9} fontFamily="DM Sans" fontWeight="700">AFE IC</text>
      <text x={86} y={62} textAnchor="middle" fill="#2A6A4A" fontSize={6.5} fontFamily="JetBrains Mono">±1 mV</text>
      <text x={86} y={74} textAnchor="middle" fill="#2A6A4A" fontSize={6.5} fontFamily="JetBrains Mono">10 ms</text>
      <text x={86} y={86} textAnchor="middle" fill="#2A6A4A" fontSize={6.5} fontFamily="JetBrains Mono">ISO SPI</text>
      <text x={86} y={98} textAnchor="middle" fill="#2A6A4A" fontSize={6.5} fontFamily="JetBrains Mono">daisy-chain</text>
      <text x={86} y={126} textAnchor="middle" fill="#2A4A3A" fontSize={6.5} fontFamily="DM Sans">Analog Front-End</text>

      {/* AFE → MCU */}
      <Arr x1={112} y1={73} x2={130} y2={73} color="#00994D" mrk="cd-g" />

      {/* MCU */}
      <rect x={130} y={40} width={50} height={66} rx={4} fill="#001508" stroke="#00994D" strokeWidth={1} />
      <text x={155} y={58} textAnchor="middle" fill="#00994D" fontSize={9} fontFamily="DM Sans" fontWeight="700">MCU</text>
      <text x={155} y={70} textAnchor="middle" fill="#2A6A4A" fontSize={6.5} fontFamily="JetBrains Mono">SoC/SoH</text>
      <text x={155} y={80} textAnchor="middle" fill="#2A6A4A" fontSize={6.5} fontFamily="JetBrains Mono">protect</text>
      <text x={155} y={90} textAnchor="middle" fill="#2A6A4A" fontSize={6.5} fontFamily="JetBrains Mono">balance</text>
      <text x={155} y={115} textAnchor="middle" fill="#2A4A3A" fontSize={6.5} fontFamily="DM Sans">Processor</text>

      {/* MCU outputs */}
      <Arr x1={180} y1={54} x2={216} y2={54} color="#38BDF8" mrk="cd-b" />
      <Blk x={216} y={44} w={40} h={20} label="CAN" sub="→ VCU" color="#38BDF8" fill="#050F1A" />

      <Arr x1={180} y1={73} x2={216} y2={73} color="#FFB800" mrk="cd-a" />
      <Blk x={216} y={63} w={40} h={20} label="BAL" sub="passive" color="#FFB800" fill="#0A0C05" />

      <Arr x1={180} y1={92} x2={216} y2={92} color="#FF3B3B" mrk="cd-r" />
      <Blk x={216} y={82} w={40} h={20} label="KM" sub="contactor" color="#FF3B3B" fill="#100508" />
    </DiagramSvg>
  );
}

// ── 3. Main Contactor (precharge circuit) ─────────────────────────

function ContactorDiagram() {
  // HV+/HV- buses at top/bottom; 3 paths in middle
  const BUS_Y_TOP = 28;
  const BUS_Y_BOT = 132;
  const LEFT_X = 22;
  const RIGHT_X = 238;
  return (
    <DiagramSvg title="MAIN  CONTACTOR  +  PRECHARGE  CIRCUIT">
      {/* HV bus bars */}
      <line x1={LEFT_X} y1={BUS_Y_TOP} x2={RIGHT_X} y2={BUS_Y_TOP} stroke="#FF3B3B" strokeWidth={2} />
      <text x={LEFT_X - 2} y={BUS_Y_TOP - 6} fill="#CC3B3B" fontSize={7} fontFamily="JetBrains Mono">BATT+</text>
      <text x={RIGHT_X - 24} y={BUS_Y_TOP - 6} fill="#CC3B3B" fontSize={7} fontFamily="JetBrains Mono">BUS+</text>

      <line x1={LEFT_X} y1={BUS_Y_BOT} x2={RIGHT_X} y2={BUS_Y_BOT} stroke="#38BDF8" strokeWidth={2} />
      <text x={LEFT_X - 2} y={BUS_Y_BOT + 12} fill="#38BDF8" fontSize={7} fontFamily="JetBrains Mono">BATT−</text>
      <text x={RIGHT_X - 24} y={BUS_Y_BOT + 12} fill="#38BDF8" fontSize={7} fontFamily="JetBrains Mono">BUS−</text>

      {/* Path 1: KM+ main contactor (top) */}
      <line x1={LEFT_X + 20} y1={BUS_Y_TOP} x2={LEFT_X + 20} y2={48} stroke="#FF3B3B" strokeWidth={1} />
      <rect x={LEFT_X + 8} y={48} width={36} height={22} rx={3} fill="#100508" stroke="#CC3B3B" strokeWidth={1} />
      <text x={LEFT_X + 26} y={59} textAnchor="middle" dominantBaseline="middle" fill="#CC3B3B" fontSize={7.5} fontFamily="JetBrains Mono">KM+</text>
      <line x1={LEFT_X + 20} y1={70} x2={LEFT_X + 20} y2={BUS_Y_TOP} stroke="#FF3B3B" strokeWidth={0.5} strokeDasharray="2 2" />
      {/* right side of KM+ → BUS+ */}
      <line x1={LEFT_X + 44} y1={59} x2={RIGHT_X - 20} y2={59} stroke="#FF3B3B" strokeWidth={1} />
      <line x1={RIGHT_X - 20} y1={BUS_Y_TOP} x2={RIGHT_X - 20} y2={59} stroke="#FF3B3B" strokeWidth={1} />

      {/* Path 2: Precharge resistor + KM_pre (middle dashed) */}
      <line x1={LEFT_X + 40} y1={BUS_Y_TOP} x2={LEFT_X + 40} y2={80} stroke="#FFB800" strokeWidth={1} strokeDasharray="3 2" />
      {/* Resistor zigzag symbol at ~x=60-90 */}
      {[0,1,2,3,4].map(j => (
        <line key={j}
          x1={LEFT_X + 40 + j * 8} y1={j % 2 === 0 ? 80 : 86}
          x2={LEFT_X + 48 + j * 8} y2={j % 2 === 0 ? 86 : 80}
          stroke="#FFB800" strokeWidth={1} strokeDasharray="3 2" />
      ))}
      <text x={LEFT_X + 64} y={92} textAnchor="middle" fill="#A07800" fontSize={6.5} fontFamily="JetBrains Mono">R_pre</text>
      {/* KM_pre contactor */}
      <rect x={LEFT_X + 100} y={73} width={36} height={20} rx={3} fill="#0A0A02" stroke="#FFB80088" strokeWidth={1} strokeDasharray="2 2" />
      <text x={LEFT_X + 118} y={83} textAnchor="middle" dominantBaseline="middle" fill="#FFB800" fontSize={7} fontFamily="JetBrains Mono">KM_pre</text>
      <line x1={LEFT_X + 136} y1={83} x2={RIGHT_X - 40} y2={83} stroke="#FFB800" strokeWidth={1} strokeDasharray="3 2" />
      <line x1={RIGHT_X - 40} y1={BUS_Y_TOP} x2={RIGHT_X - 40} y2={83} stroke="#FFB800" strokeWidth={1} strokeDasharray="3 2" />
      <text x={130} y={100} textAnchor="middle" fill="#664400" fontSize={6.5} fontFamily="JetBrains Mono">limits inrush current</text>

      {/* Path 3: KM− main contactor (bottom) */}
      <line x1={LEFT_X + 20} y1={BUS_Y_BOT} x2={LEFT_X + 20} y2={110} stroke="#38BDF8" strokeWidth={1} />
      <rect x={LEFT_X + 8} y={89} width={36} height={22} rx={3} fill="#050A10" stroke="#1E6AAA" strokeWidth={1} />
      <text x={LEFT_X + 26} y={100} textAnchor="middle" dominantBaseline="middle" fill="#38BDF8" fontSize={7.5} fontFamily="JetBrains Mono">KM−</text>
      <line x1={LEFT_X + 44} y1={100} x2={RIGHT_X - 20} y2={100} stroke="#38BDF8" strokeWidth={1} />
      <line x1={RIGHT_X - 20} y1={BUS_Y_BOT} x2={RIGHT_X - 20} y2={100} stroke="#38BDF8" strokeWidth={1} />

      {/* BMS coil control labels */}
      <line x1={LEFT_X + 26} y1={70} x2={LEFT_X + 26} y2={89} stroke="#00664460" strokeWidth={0.8} strokeDasharray="2 2" />
      <text x={130} y={148} textAnchor="middle" fill="#2A4A3A" fontSize={7} fontFamily="JetBrains Mono">BMS drives KM+ / KM− coils</text>
    </DiagramSvg>
  );
}

// ── 4. DC Contactor ───────────────────────────────────────────────

function DcContactorDiagram() {
  return (
    <DiagramSvg title="DC  FAST  CHARGE  ISOLATION  CIRCUIT">
      {/* EVSE side */}
      <text x={20} y={50} textAnchor="middle" fill="#A07800" fontSize={8} fontFamily="DM Sans" fontWeight="700">EVSE</text>
      <text x={20} y={62} textAnchor="middle" fill="#664400" fontSize={7} fontFamily="JetBrains Mono">DC src</text>

      {/* DC+ rail */}
      <line x1={38} y1={44} x2={70} y2={44} stroke="#FF3B3B" strokeWidth={1.5} />
      <rect x={70} y={34} width={50} height={20} rx={3} fill="#100508" stroke="#CC3B3B" strokeWidth={1} />
      <text x={95} y={44} textAnchor="middle" dominantBaseline="middle" fill="#CC3B3B" fontSize={8} fontFamily="JetBrains Mono">K_dc+</text>
      <line x1={120} y1={44} x2={200} y2={44} stroke="#FF3B3B" strokeWidth={1.5} />
      <text x={204} y={47} fill="#CC3B3B" fontSize={7} fontFamily="JetBrains Mono">HV+</text>

      {/* DC− rail */}
      <line x1={38} y1={96} x2={70} y2={96} stroke="#38BDF8" strokeWidth={1.5} />
      <rect x={70} y={86} width={50} height={20} rx={3} fill="#050A10" stroke="#1E6AAA" strokeWidth={1} />
      <text x={95} y={96} textAnchor="middle" dominantBaseline="middle" fill="#38BDF8" fontSize={8} fontFamily="JetBrains Mono">K_dc−</text>
      <line x1={120} y1={96} x2={200} y2={96} stroke="#38BDF8" strokeWidth={1.5} />
      <text x={204} y={99} fill="#38BDF8" fontSize={7} fontFamily="JetBrains Mono">HV−</text>

      {/* BMS coil control */}
      <line x1={95} y1={54} x2={95} y2={86} stroke="#00664466" strokeWidth={0.8} strokeDasharray="2 2" />
      <line x1={95} y1={106} x2={95} y2={124} stroke="#00664466" strokeWidth={0.8} strokeDasharray="2 2" />
      <rect x={68} y={124} width={54} height={18} rx={3} fill="#001508" stroke="#00664444" strokeWidth={1} />
      <text x={95} y={133} textAnchor="middle" dominantBaseline="middle" fill="#006644" fontSize={7.5} fontFamily="DM Sans" fontWeight="600">BMS coil ctrl</text>

      {/* Weld detection sense line */}
      <line x1={95} y1={44} x2={95} y2={34} stroke="#FFB80055" strokeWidth={0.8} strokeDasharray="2 2" />
      <line x1={95} y1={34} x2={170} y2={34} stroke="#FFB80055" strokeWidth={0.8} strokeDasharray="2 2" />
      <text x={172} y={37} fill="#664400" fontSize={6} fontFamily="JetBrains Mono">weld detect</text>

      {/* ISO 15118 handshake label */}
      <rect x={30} y={110} width={60} height={28} rx={3} fill="#080C14" stroke="#38BDF844" strokeWidth={1} />
      <text x={60} y={121} textAnchor="middle" fill="#38BDF8" fontSize={6.5} fontFamily="JetBrains Mono">ISO 15118</text>
      <text x={60} y={131} textAnchor="middle" fill="#2A5A6A" fontSize={6.5} fontFamily="JetBrains Mono">handshake</text>
      <text x={60} y={141} textAnchor="middle" fill="#1A3A4A" fontSize={6} fontFamily="JetBrains Mono">before close</text>

      {/* Up-to voltage label */}
      <text x={130} y={148} textAnchor="middle" fill="#2A4A6A" fontSize={7} fontFamily="JetBrains Mono">up to 1 000 V DC · 500 A</text>
    </DiagramSvg>
  );
}

// ── 5. Traction Inverter (3-phase IGBT bridge) ────────────────────

function InverterDiagram() {
  const phases = ['U', 'V', 'W'];
  const phColors = ['#38BDF8', '#F472B6', '#4ADE80'];
  const xStart = 70;
  const xGap = 56;

  return (
    <DiagramSvg title="3-PHASE  SiC  INVERTER  BRIDGE">
      {/* DC bus rails */}
      <line x1={20} y1={24} x2={232} y2={24} stroke="#FF3B3B" strokeWidth={2} />
      <text x={8} y={27} fill="#CC3B3B" fontSize={7} fontFamily="JetBrains Mono">DC+</text>
      <line x1={20} y1={136} x2={232} y2={136} stroke="#38BDF8" strokeWidth={2} />
      <text x={8} y={139} fill="#38BDF8" fontSize={7} fontFamily="JetBrains Mono">DC−</text>

      {/* Bus capacitor symbol */}
      <line x1={28} y1={30} x2={28} y2={60} stroke="#FFB800" strokeWidth={1} />
      <line x1={20} y1={60} x2={36} y2={60} stroke="#FFB800" strokeWidth={2} />
      <line x1={20} y1={64} x2={36} y2={64} stroke="#FFB800" strokeWidth={2} />
      <line x1={28} y1={64} x2={28} y2={130} stroke="#FFB800" strokeWidth={1} />
      <text x={40} y={64} fill="#A07800" fontSize={6.5} fontFamily="JetBrains Mono">C_dc</text>

      {/* 3 half-bridge legs */}
      {phases.map((ph, i) => {
        const cx = xStart + i * xGap;
        const color = phColors[i];
        return (
          <g key={ph}>
            {/* top IGBT (high-side) */}
            <line x1={cx} y1={24} x2={cx} y2={38} stroke="#FF3B3B" strokeWidth={1} />
            <rect x={cx - 14} y={38} width={28} height={24} rx={3} fill="#100508" stroke="#CC3B3B" strokeWidth={1} />
            <text x={cx} y={50} textAnchor="middle" dominantBaseline="middle" fill="#CC3B3B" fontSize={7.5} fontFamily="JetBrains Mono">SiC</text>
            <line x1={cx} y1={62} x2={cx} y2={80} stroke="#FF3B3B" strokeWidth={1} />

            {/* mid-point (output node) */}
            <circle cx={cx} cy={80} r={3} fill={color} />

            {/* bottom IGBT (low-side) */}
            <line x1={cx} y1={80} x2={cx} y2={98} stroke="#38BDF8" strokeWidth={1} />
            <rect x={cx - 14} y={98} width={28} height={24} rx={3} fill="#050A10" stroke="#1E6AAA" strokeWidth={1} />
            <text x={cx} y={110} textAnchor="middle" dominantBaseline="middle" fill="#38BDF8" fontSize={7.5} fontFamily="JetBrains Mono">SiC</text>
            <line x1={cx} y1={122} x2={cx} y2={136} stroke="#38BDF8" strokeWidth={1} />

            {/* output arrow → motor */}
            <line x1={cx + 14} y1={80} x2={cx + 28} y2={80} stroke={color} strokeWidth={1.2} markerEnd={`url(#cd-d)`} />
            <text x={cx + 32} y={83} fill={color} fontSize={8} fontFamily="JetBrains Mono" fontWeight="600">{ph}</text>

            {/* phase label below */}
            <text x={cx} y={149} textAnchor="middle" fill="#2A4A6A" fontSize={6.5} fontFamily="DM Sans">{ph}-phase</text>
          </g>
        );
      })}

      {/* PWM label */}
      <text x={130} y={155} textAnchor="middle" fill="#3A3A6A" fontSize={7} fontFamily="JetBrains Mono">PWM @5–100 kHz  ·  FOC torque control</text>
    </DiagramSvg>
  );
}

// ── 6. Electric Motor (PMSM cross-section) ───────────────────────

function MotorDiagram() {
  const cx = 100, cy = 82, rStator = 66, rRotor = 40, rMag = 48;
  const phColors = ['#38BDF8', '#F472B6', '#4ADE80'];
  const phLabels = ['U', 'V', 'W'];

  // 12 stator slots
  const slots = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
    return {
      angle,
      x1: cx + rStator * Math.cos(angle),
      y1: cy + rStator * Math.sin(angle),
      x2: cx + (rStator - 14) * Math.cos(angle),
      y2: cy + (rStator - 14) * Math.sin(angle),
      color: phColors[i % 3],
    };
  });

  // 4 rotor poles (N/S/N/S)
  const poles = ['N', 'S', 'N', 'S'].map((label, i) => {
    const angle = (i / 4) * Math.PI * 2 - Math.PI / 4;
    return { label, angle };
  });

  return (
    <DiagramSvg title="PMSM  CROSS-SECTION  (SIMPLIFIED)">
      {/* Stator ring */}
      <circle cx={cx} cy={cy} r={rStator} fill="none" stroke="#2A4A6A" strokeWidth={12} />
      <circle cx={cx} cy={cy} r={rStator + 6} fill="none" stroke="#1A2A40" strokeWidth={2} />

      {/* Stator slots / windings */}
      {slots.map((s, i) => (
        <g key={i}>
          <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={s.color} strokeWidth={3} opacity={0.7} />
        </g>
      ))}

      {/* Air gap */}
      <circle cx={cx} cy={cy} r={rRotor + 4} fill="none" stroke="#1A2A40" strokeWidth={1} strokeDasharray="3 3" />

      {/* Rotor body */}
      <circle cx={cx} cy={cy} r={rRotor} fill="#050E18" stroke="#2A4A6A" strokeWidth={1.5} />

      {/* Permanent magnets */}
      {poles.map((p, i) => {
        const a1 = p.angle - Math.PI / 5;
        const a2 = p.angle + Math.PI / 5;
        const color = p.label === 'N' ? '#FF3B3B' : '#38BDF8';
        // Arc path for magnet
        const x1 = cx + rMag * Math.cos(a1), y1 = cy + rMag * Math.sin(a1);
        const x2 = cx + rMag * Math.cos(a2), y2 = cy + rMag * Math.sin(a2);
        const mx = cx + rMag * Math.cos(p.angle), my = cy + rMag * Math.sin(p.angle);
        return (
          <g key={i}>
            <path d={`M ${x1} ${y1} A ${rMag} ${rMag} 0 0 1 ${x2} ${y2} L ${cx + (rRotor - 8) * Math.cos(a2)} ${cy + (rRotor - 8) * Math.sin(a2)} A ${rRotor - 8} ${rRotor - 8} 0 0 0 ${cx + (rRotor - 8) * Math.cos(a1)} ${cy + (rRotor - 8) * Math.sin(a1)} Z`}
              fill={color} opacity={0.7} />
            <text x={mx} y={my + 3} textAnchor="middle" dominantBaseline="middle"
              fill="#FFF" fontSize={9} fontFamily="Space Grotesk" fontWeight="700">{p.label}</text>
          </g>
        );
      })}

      {/* Rotation arrow */}
      <path d={`M ${cx + rRotor - 10} ${cy - 12} A 18 18 0 0 1 ${cx + 12} ${cy + rRotor - 10}`}
        fill="none" stroke="#FFB800" strokeWidth={1.5} strokeDasharray="4 2" markerEnd="url(#cd-a)" />

      {/* Shaft */}
      <circle cx={cx} cy={cy} r={6} fill="#1A2A3A" stroke="#38BDF8" strokeWidth={1} />
      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill="#38BDF8" fontSize={6} fontFamily="JetBrains Mono">ω</text>

      {/* Phase input arrows */}
      {phLabels.map((ph, i) => {
        const angle = (i / 3) * Math.PI * 2 + Math.PI / 2;
        const ox = cx + (rStator + 20) * Math.cos(angle);
        const oy = cy + (rStator + 20) * Math.sin(angle);
        const ix = cx + (rStator + 8) * Math.cos(angle);
        const iy = cy + (rStator + 8) * Math.sin(angle);
        return (
          <g key={ph}>
            <line x1={ox} y1={oy} x2={ix} y2={iy} stroke={phColors[i]} strokeWidth={1.5} markerEnd="url(#cd-d)" />
            <text x={ox} y={oy} textAnchor="middle" dominantBaseline="middle" fill={phColors[i]} fontSize={9} fontFamily="JetBrains Mono" fontWeight="700">{ph}</text>
          </g>
        );
      })}

      {/* Labels */}
      <text x={cx} y={cy + rStator + 16} textAnchor="middle" fill="#2A4A6A" fontSize={7} fontFamily="DM Sans">STATOR (3-phase windings)</text>

      {/* Right-side legend */}
      <text x={195} y={40} fill="#2A4A6A" fontSize={7} fontFamily="DM Sans">Stator slots:</text>
      {phLabels.map((ph, i) => (
        <g key={ph}>
          <rect x={195} y={48 + i * 14} width={10} height={8} rx={1} fill={phColors[i]} opacity={0.7} />
          <text x={210} y={56 + i * 14} fill={phColors[i]} fontSize={7} fontFamily="JetBrains Mono">{ph}-phase</text>
        </g>
      ))}
      <text x={195} y={100} fill="#2A4A6A" fontSize={7} fontFamily="DM Sans">Rotor magnets:</text>
      <rect x={195} y={106} width={10} height={7} rx={1} fill="#FF3B3B" opacity={0.7} />
      <text x={210} y={113} fill="#CC3B3B" fontSize={7} fontFamily="JetBrains Mono">N-pole</text>
      <rect x={195} y={116} width={10} height={7} rx={1} fill="#38BDF8" opacity={0.7} />
      <text x={210} y={123} fill="#38BDF8" fontSize={7} fontFamily="JetBrains Mono">S-pole</text>
      <text x={195} y={136} fill="#A07800" fontSize={7} fontFamily="JetBrains Mono">↻ rotation</text>
    </DiagramSvg>
  );
}

// ── 7. Reduction Gearbox ──────────────────────────────────────────

function GearboxDiagram() {
  // Simplified gear teeth using a polygon approximation
  function gearPath(cx: number, cy: number, r: number, teeth: number, toothH: number): string {
    const pts: string[] = [];
    for (let i = 0; i < teeth * 2; i++) {
      const angle = (i / (teeth * 2)) * Math.PI * 2;
      const rr = i % 2 === 0 ? r + toothH : r;
      pts.push(`${cx + rr * Math.cos(angle)},${cy + rr * Math.sin(angle)}`);
    }
    return `M ${pts.join(' L ')} Z`;
  }

  const pinCx = 70, pinCy = 80, pinR = 26, pinTeeth = 10;
  const ringCx = 178, ringCy = 80, ringR = 54, ringTeeth = 20;

  return (
    <DiagramSvg title="SINGLE-SPEED  REDUCTION  GEARBOX">
      {/* Pinion gear (motor side, small) */}
      <path d={gearPath(pinCx, pinCy, pinR, pinTeeth, 5)} fill="#0A1428" stroke="#FB923C" strokeWidth={1.2} />
      <circle cx={pinCx} cy={pinCy} r={pinR - 6} fill="#080E18" stroke="#FB923C55" strokeWidth={0.8} />
      <circle cx={pinCx} cy={pinCy} r={5} fill="#1A2A3A" stroke="#FB923C" strokeWidth={1} />
      {/* rotation arrow */}
      <path d={`M ${pinCx + pinR - 8} ${pinCy - 8} A 12 12 0 0 1 ${pinCx + 8} ${pinCy + pinR - 8}`}
        fill="none" stroke="#FB923C" strokeWidth={1.2} markerEnd="url(#cd-d)" />
      <text x={pinCx} y={pinCy + 2} textAnchor="middle" dominantBaseline="middle"
        fill="#FB923C" fontSize={7} fontFamily="JetBrains Mono">↻</text>

      {/* Motor input arrow */}
      <line x1={18} y1={80} x2={pinCx - pinR - 4} y2={80} stroke="#FB923C" strokeWidth={1.5} markerEnd="url(#cd-d)" />
      <text x={18} y={72} fill="#FB923C" fontSize={7} fontFamily="JetBrains Mono">Motor</text>
      <text x={14} y={88} fill="#A06030" fontSize={6.5} fontFamily="JetBrains Mono">15k RPM</text>

      {/* Mesh point indicator */}
      <circle cx={(pinCx + pinR + ringCx - ringR) / 2} cy={80} r={3} fill="#FFB800" opacity={0.8} />

      {/* Ring gear (axle side, large) */}
      <path d={gearPath(ringCx, ringCy, ringR, ringTeeth, 6)} fill="#0A1428" stroke="#4ADE80" strokeWidth={1.2} />
      <circle cx={ringCx} cy={ringCy} r={ringR - 8} fill="#080E18" stroke="#4ADE8055" strokeWidth={0.8} />
      <circle cx={ringCx} cy={ringCy} r={6} fill="#1A2A3A" stroke="#4ADE80" strokeWidth={1} />
      {/* rotation arrow (opposite direction) */}
      <path d={`M ${ringCx - ringR + 8} ${ringCy - 8} A 16 16 0 0 0 ${ringCx - 8} ${ringCy + ringR - 8}`}
        fill="none" stroke="#4ADE80" strokeWidth={1.2} markerEnd="url(#cd-d)" />
      <text x={ringCx} y={ringCy + 2} textAnchor="middle" dominantBaseline="middle"
        fill="#4ADE80" fontSize={7} fontFamily="JetBrains Mono">↺</text>

      {/* Axle output arrow */}
      <line x1={ringCx + ringR + 4} y1={80} x2={248} y2={80} stroke="#4ADE80" strokeWidth={1.5} markerEnd="url(#cd-d)" />
      <text x={235} y={72} fill="#4ADE80" fontSize={7} fontFamily="JetBrains Mono">Axle</text>
      <text x={225} y={88} fill="#2A6A3A" fontSize={6.5} fontFamily="JetBrains Mono">1.5k RPM</text>

      {/* Ratio callout */}
      <rect x={94} y={108} width={72} height={34} rx={4} fill="#080E18" stroke="#FFB80044" strokeWidth={1} />
      <text x={130} y={121} textAnchor="middle" fill="#FFB800" fontSize={11} fontFamily="Space Grotesk" fontWeight="700">i = 10 : 1</text>
      <text x={130} y={133} textAnchor="middle" fill="#664400" fontSize={7} fontFamily="JetBrains Mono">τ × 10  ·  ω ÷ 10</text>

      {/* Labels */}
      <text x={pinCx} y={150} textAnchor="middle" fill="#6A4020" fontSize={7} fontFamily="DM Sans">Pinion</text>
      <text x={ringCx} y={150} textAnchor="middle" fill="#2A6A3A" fontSize={7} fontFamily="DM Sans">Ring gear + diff</text>
    </DiagramSvg>
  );
}

// ── 8. On-Board Charger ───────────────────────────────────────────

function ObcDiagram() {
  const blocks = [
    { label: 'EMI\nFilter', sub: '~', color: '#38BDF8', x: 52 },
    { label: 'PFC', sub: 'cos φ→1', color: '#38BDF8', x: 110 },
    { label: 'Iso\nLLC', sub: 'galvanic', color: '#A78BFA', x: 168 },
    { label: 'HV\nOutput', sub: 'DC reg.', color: '#00FF88', x: 224 },
  ];

  return (
    <DiagramSvg title="ON-BOARD  CHARGER  SIGNAL  CHAIN">
      {/* AC source */}
      <rect x={4} y={54} width={40} height={52} rx={4} fill="#050A18" stroke="#38BDF844" strokeWidth={1} />
      <text x={24} y={70} textAnchor="middle" fill="#38BDF8" fontSize={8} fontFamily="DM Sans" fontWeight="600">AC</text>
      <text x={24} y={82} textAnchor="middle" fill="#2A5A7A" fontSize={7} fontFamily="JetBrains Mono">240V</text>
      {/* sine wave */}
      <path d="M 10,96 Q 15,86 20,96 Q 25,106 30,96 Q 35,86 40,96"
        fill="none" stroke="#38BDF8" strokeWidth={1.2} />

      {/* AC → EMI arrow */}
      <Arr x1={44} y1={80} x2={52} y2={80} color="#38BDF8" mrk="cd-b" />

      {/* Block chain */}
      {blocks.map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={56} width={48} height={48} rx={4} fill="#060C1A" stroke={b.color} strokeWidth={1} />
          <text x={b.x + 24} y={76} textAnchor="middle" fill="#C8D8E8" fontSize={9} fontFamily="DM Sans" fontWeight="600">
            {b.label.split('\n').map((l, j) => <tspan key={j} x={b.x + 24} dy={j === 0 ? 0 : 12}>{l}</tspan>)}
          </text>
          <text x={b.x + 24} y={96} textAnchor="middle" fill={b.color} fontSize={6.5} fontFamily="JetBrains Mono">{b.sub}</text>
          {i < blocks.length - 1 && (
            <Arr x1={b.x + 48} y1={80} x2={b.x + 56} y2={80} color={b.color} mrk="cd-b" />
          )}
        </g>
      ))}

      {/* Isolation barrier */}
      <line x1={192} y1={46} x2={192} y2={116} stroke="#7A5AAA" strokeWidth={1} strokeDasharray="4 2" opacity={0.6} />
      <text x={192} y={44} textAnchor="middle" fill="#5A3A8A" fontSize={6.5} fontFamily="JetBrains Mono">isolation</text>

      {/* V2G note */}
      <text x={130} y={124} textAnchor="middle" fill="#2A4A6A" fontSize={7} fontFamily="JetBrains Mono">bidirectional → V2G / V2H capable</text>

      {/* PFC annotation */}
      <text x={134} y={136} textAnchor="middle" fill="#1A3A5A" fontSize={7} fontFamily="JetBrains Mono">PF &gt; 0.99  ·  η 93–96%</text>

      {/* Battery symbol on right */}
      <rect x={8} y={16} width={36} height={26} rx={3} fill="#001508" stroke="#00FF88" strokeWidth={1} />
      <rect x={18} y={13} width={12} height={4} rx={1} fill="#FF3B3B" />
      <text x={26} y={29} textAnchor="middle" dominantBaseline="middle" fill="#00FF88" fontSize={7.5} fontFamily="JetBrains Mono">HV bat</text>
      <Arr x1={44} y1={29} x2={228} y2={56} color="#00994D" mrk="cd-g" dashed />
      <text x={90} y={24} fill="#2A4A3A" fontSize={6.5} fontFamily="JetBrains Mono">charges →</text>
    </DiagramSvg>
  );
}

// ── 9. AC Charge Port ─────────────────────────────────────────────

function ChargerPortDiagram() {
  // J1772 pin layout on connector face
  const pins = [
    { label: 'L1', sub: 'Line (AC)', color: '#FF3B3B', x: 100, y: 42 },
    { label: 'N',  sub: 'Neutral',  color: '#C8D8E8', x: 152, y: 42 },
    { label: 'PE', sub: 'Ground',   color: '#4ADE80', x: 176, y: 78 },
    { label: 'PP', sub: 'Proximity',color: '#FFB800', x: 152, y: 116 },
    { label: 'CP', sub: 'Ctrl Pilot',color: '#38BDF8',x: 100, y: 116 },
  ];

  return (
    <DiagramSvg title="J1772  CONNECTOR  FACE  +  PILOT  SIGNAL">
      {/* Connector housing outline */}
      <ellipse cx={130} cy={80} rx={62} ry={58} fill="#060C18" stroke="#2A4A6A" strokeWidth={2} />
      <ellipse cx={130} cy={80} rx={56} ry={52} fill="none" stroke="#1A2A40" strokeWidth={1} strokeDasharray="3 3" />

      {/* Pins */}
      {pins.map(p => (
        <g key={p.label}>
          <circle cx={p.x} cy={p.y} r={12} fill="#080E18" stroke={p.color} strokeWidth={1.5} />
          <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle"
            fill={p.color} fontSize={8} fontFamily="JetBrains Mono" fontWeight="700">{p.label}</text>
        </g>
      ))}

      {/* Connector label */}
      <text x={130} y={80} textAnchor="middle" dominantBaseline="middle" fill="#1A3A5A" fontSize={8} fontFamily="DM Sans">J1772</text>

      {/* Pin legend */}
      {pins.map((p, i) => (
        <g key={p.label}>
          <circle cx={212} cy={32 + i * 22} r={4} fill="#080E18" stroke={p.color} strokeWidth={1} />
          <text x={220} y={36 + i * 22} fill={p.color} fontSize={7} fontFamily="JetBrains Mono">{p.label}</text>
          <text x={220} y={45 + i * 22} fill="#2A4A5A" fontSize={6.5} fontFamily="DM Sans">{p.sub}</text>
        </g>
      ))}

      {/* CP duty cycle note */}
      <rect x={4} y={138} width={252} height={18} rx={3} fill="#060C18" stroke="#38BDF822" strokeWidth={1} />
      <text x={130} y={148} textAnchor="middle" fill="#2A5A7A" fontSize={6.5} fontFamily="JetBrains Mono">
        CP duty 16%→96% encodes 10 A → 60 A EVSE limit
      </text>
    </DiagramSvg>
  );
}

// ── 10. DC Fast Charge Port (CCS2) ────────────────────────────────

function DcPortDiagram() {
  return (
    <DiagramSvg title="CCS2  CONNECTOR  FACE  (COMBINED  CHARGING)">
      {/* AC section (top rounded rectangle) */}
      <rect x={44} y={14} width={128} height={78} rx={16} fill="#060C18" stroke="#38BDF8" strokeWidth={1.5} />
      <text x={108} y={26} textAnchor="middle" fill="#38BDF888" fontSize={6.5} fontFamily="JetBrains Mono">AC Section (Type 2)</text>

      {/* AC pins */}
      {[
        { l: 'L1', x: 72,  y: 44, c: '#FF3B3B' },
        { l: 'L2', x: 108, y: 38, c: '#FF8800' },
        { l: 'L3', x: 144, y: 44, c: '#FFD700' },
        { l: 'N',  x: 72,  y: 74, c: '#C8D8E8' },
        { l: 'PE', x: 144, y: 74, c: '#4ADE80' },
        { l: 'PP', x: 108, y: 80, c: '#FFB800' },
        { l: 'CP', x: 88,  y: 60, c: '#38BDF8' },
      ].map(p => (
        <g key={p.l}>
          <circle cx={p.x} cy={p.y} r={9} fill="#080E18" stroke={p.c} strokeWidth={1.2} />
          <text x={p.x} y={p.y + 1} textAnchor="middle" dominantBaseline="middle"
            fill={p.c} fontSize={6.5} fontFamily="JetBrains Mono">{p.l}</text>
        </g>
      ))}

      {/* Joining bracket between AC and DC sections */}
      <path d="M 76,92 L 56,100 L 56,140 L 160,140 L 160,100 L 140,92"
        fill="#060C18" stroke="#F59E0B" strokeWidth={1.5} />
      <text x={108} y={104} textAnchor="middle" fill="#F59E0B88" fontSize={6.5} fontFamily="JetBrains Mono">DC Section</text>

      {/* DC pins (two large circles) */}
      <circle cx={82}  cy={122} r={14} fill="#100508" stroke="#CC3B3B" strokeWidth={2} />
      <text x={82}  y={122} textAnchor="middle" dominantBaseline="middle" fill="#CC3B3B" fontSize={9} fontFamily="JetBrains Mono" fontWeight="700">DC+</text>

      <circle cx={134} cy={122} r={14} fill="#050A10" stroke="#1E6AAA" strokeWidth={2} />
      <text x={134} y={122} textAnchor="middle" dominantBaseline="middle" fill="#38BDF8" fontSize={9} fontFamily="JetBrains Mono" fontWeight="700">DC−</text>

      {/* Spec labels */}
      <text x={200} y={32} fill="#2A4A6A" fontSize={7} fontFamily="JetBrains Mono">Max:</text>
      <text x={200} y={44} fill="#F59E0B" fontSize={8} fontFamily="JetBrains Mono">350 kW</text>
      <text x={200} y={56} fill="#2A4A6A" fontSize={7} fontFamily="JetBrains Mono">1 000 V</text>
      <text x={200} y={68} fill="#2A4A6A" fontSize={7} fontFamily="JetBrains Mono">500 A</text>
      <text x={200} y={90} fill="#38BDF8" fontSize={6.5} fontFamily="JetBrains Mono">ISO 15118</text>
      <text x={200} y={100} fill="#2A4A5A" fontSize={6.5} fontFamily="JetBrains Mono">PLC on CP</text>
    </DiagramSvg>
  );
}

// ── 11. DC-DC Converter ───────────────────────────────────────────

function DcDcDiagram() {
  return (
    <DiagramSvg title="ISOLATED  DC-DC  CONVERTER  (LLC  TOPOLOGY)">
      {/* HV input */}
      <rect x={4} y={54} width={36} height={52} rx={4} fill="#100508" stroke="#FF3B3B55" strokeWidth={1} />
      <text x={22} y={74} textAnchor="middle" fill="#FF3B3B" fontSize={9} fontFamily="Space Grotesk" fontWeight="700">400V</text>
      <text x={22} y={88} textAnchor="middle" fill="#CC3B3B" fontSize={7} fontFamily="JetBrains Mono">HV Bus</text>
      <Arr x1={40} y1={80} x2={54} y2={80} color="#FF3B3B" mrk="cd-r" />

      {/* H-Bridge */}
      <rect x={54} y={52} width={48} height={56} rx={4} fill="#0A0508" stroke="#CC3B3B" strokeWidth={1} />
      <text x={78} y={72} textAnchor="middle" fill="#CC3B3B" fontSize={8} fontFamily="DM Sans" fontWeight="700">H-Bridge</text>
      <text x={78} y={84} textAnchor="middle" fill="#882222" fontSize={7} fontFamily="JetBrains Mono">SiC FETs</text>
      <text x={78} y={96} textAnchor="middle" fill="#662222" fontSize={6.5} fontFamily="JetBrains Mono">~100 kHz</text>
      <Arr x1={102} y1={80} x2={114} y2={80} color="#CC3B3B" mrk="cd-r" />

      {/* Transformer (isolation) */}
      <rect x={114} y={50} width={50} height={60} rx={4} fill="#060C18" stroke="#A78BFA" strokeWidth={1.2} />
      {/* Primary coil */}
      {[0,1,2].map(i => <ellipse key={i} cx={128} cy={70 + i * 10} rx={6} ry={4} fill="none" stroke="#A78BFA" strokeWidth={1} />)}
      {/* Isolation barrier */}
      <line x1={139} y1={52} x2={139} y2={108} stroke="#7A5AAA" strokeWidth={1} strokeDasharray="3 2" />
      {/* Secondary coil */}
      {[0,1,2].map(i => <ellipse key={i} cx={152} cy={70 + i * 10} rx={6} ry={4} fill="none" stroke="#4ADE80" strokeWidth={1} />)}
      <text x={139} y={46} textAnchor="middle" fill="#5A3A8A" fontSize={6} fontFamily="JetBrains Mono">ISO</text>
      <Arr x1={164} y1={80} x2={176} y2={80} color="#4ADE80" mrk="cd-g" />

      {/* Rectifier */}
      <rect x={176} y={54} width={40} height={52} rx={4} fill="#050A08" stroke="#4ADE80" strokeWidth={1} />
      <text x={196} y={74} textAnchor="middle" fill="#4ADE80" fontSize={8} fontFamily="DM Sans" fontWeight="700">Rect +</text>
      <text x={196} y={86} textAnchor="middle" fill="#2A6A3A" fontSize={7} fontFamily="JetBrains Mono">Filter</text>
      <Arr x1={216} y1={80} x2={228} y2={80} color="#4ADE80" mrk="cd-g" />

      {/* 12V output */}
      <rect x={228} y={62} width={28} height={36} rx={4} fill="#011505" stroke="#00FF8888" strokeWidth={1} />
      <text x={242} y={78} textAnchor="middle" fill="#00FF88" fontSize={9} fontFamily="Space Grotesk" fontWeight="700">12V</text>
      <text x={242} y={90} textAnchor="middle" fill="#00994D" fontSize={7} fontFamily="JetBrains Mono">LV Bus</text>

      {/* Galvanic isolation label */}
      <text x={139} y={120} textAnchor="middle" fill="#4A2A8A" fontSize={6.5} fontFamily="JetBrains Mono">galvanic isolation</text>

      {/* Efficiency note */}
      <text x={130} y={136} textAnchor="middle" fill="#2A4A3A" fontSize={7} fontFamily="JetBrains Mono">η 92–96%  ·  1–3 kW continuous</text>
    </DiagramSvg>
  );
}

// ── 12. 12V LV Bus ────────────────────────────────────────────────

function LvBusDiagram() {
  const loads = [
    { label: 'ECUs (×100)', color: '#38BDF8', y: 30 },
    { label: 'Lighting',    color: '#FFD700', y: 56 },
    { label: 'HVAC Blower', color: '#F472B6', y: 82 },
    { label: 'Pwr Steering',color: '#4ADE80', y: 108 },
    { label: '12V Battery', color: '#FFB800', y: 134 },
  ];

  return (
    <DiagramSvg title="12 V  LOW-VOLTAGE  DISTRIBUTION  BUS">
      {/* DC-DC source */}
      <rect x={8} y={60} width={46} height={40} rx={4} fill="#0A0508" stroke="#FF3B3B55" strokeWidth={1} />
      <text x={31} y={78} textAnchor="middle" fill="#CC3B3B" fontSize={8} fontFamily="DM Sans" fontWeight="600">DC-DC</text>
      <text x={31} y={90} textAnchor="middle" fill="#882222" fontSize={6.5} fontFamily="JetBrains Mono">400→12V</text>

      {/* Bus bar */}
      <line x1={54} y1={80} x2={80} y2={80} stroke="#86EFAC" strokeWidth={1.5} />
      <line x1={80} y1={18} x2={80} y2={148} stroke="#86EFAC" strokeWidth={3} />

      {/* Load branches */}
      {loads.map((l) => (
        <g key={l.label}>
          <line x1={80} y1={l.y + 10} x2={108} y2={l.y + 10} stroke={l.color} strokeWidth={1} markerEnd="url(#cd-d)" />
          <rect x={108} y={l.y} width={100} height={20} rx={3} fill="#060C18" stroke={l.color} strokeWidth={1} />
          <text x={158} y={l.y + 10} textAnchor="middle" dominantBaseline="middle"
            fill={l.color} fontSize={8} fontFamily="DM Sans" fontWeight="600">{l.label}</text>
        </g>
      ))}

      {/* 12V battery buffer symbol */}
      {[0,1].map(i => (
        <line key={i} x1={215} y1={138 + i * 5} x2={252} y2={138 + i * 5}
          stroke="#FFB800" strokeWidth={i === 0 ? 2 : 1} />
      ))}

      {/* 14.4V label on bus */}
      <text x={62} y={15} fill="#4ADE80" fontSize={7} fontFamily="JetBrains Mono">14.4V</text>
    </DiagramSvg>
  );
}

// ── 13. Thermal Management ────────────────────────────────────────

function ThermalDiagram() {
  return (
    <DiagramSvg h={165} title="DUAL  COOLING  LOOP  ARCHITECTURE">
      {/* Loop 1: Coolant (battery + inverter + motor) — blue */}
      <text x={10} y={22} fill="#38BDF8" fontSize={7} fontFamily="JetBrains Mono">COOLANT LOOP  (H₂O-glycol)</text>

      {/* Components in loop 1 */}
      <rect x={8}   y={28} width={44} height={22} rx={3} fill="#050A14" stroke="#38BDF8" strokeWidth={1} />
      <text x={30} y={39} textAnchor="middle" dominantBaseline="middle" fill="#38BDF8" fontSize={7.5} fontFamily="DM Sans" fontWeight="600">Battery</text>

      <rect x={80}  y={28} width={44} height={22} rx={3} fill="#050A14" stroke="#7A5AAA" strokeWidth={1} />
      <text x={102} y={39} textAnchor="middle" dominantBaseline="middle" fill="#7A5AAA" fontSize={7.5} fontFamily="DM Sans" fontWeight="600">Inverter</text>

      <rect x={152} y={28} width={44} height={22} rx={3} fill="#050A14" stroke="#F472B6" strokeWidth={1} />
      <text x={174} y={39} textAnchor="middle" dominantBaseline="middle" fill="#F472B6" fontSize={7.5} fontFamily="DM Sans" fontWeight="600">Motor</text>

      {/* Pump */}
      <circle cx={228} cy={39} r={10} fill="#050A14" stroke="#38BDF8" strokeWidth={1} />
      <text x={228} y={39} textAnchor="middle" dominantBaseline="middle" fill="#38BDF8" fontSize={7} fontFamily="JetBrains Mono">⊙</text>

      {/* Loop 1 lines */}
      <line x1={52} y1={39} x2={80} y2={39} stroke="#38BDF8" strokeWidth={1} markerEnd="url(#cd-b)" />
      <line x1={124} y1={39} x2={152} y2={39} stroke="#38BDF8" strokeWidth={1} markerEnd="url(#cd-b)" />
      <line x1={196} y1={39} x2={218} y2={39} stroke="#38BDF8" strokeWidth={1} markerEnd="url(#cd-b)" />
      {/* return line (top arc) */}
      <path d="M 238,38 Q 248,20 130,14 Q 12,8 8,38" fill="none" stroke="#38BDF8" strokeWidth={1} strokeDasharray="4 2" markerEnd="url(#cd-b)" />

      {/* Chiller (heat exchange between loops) */}
      <rect x={80} y={60} width={100} height={30} rx={4} fill="#060C14" stroke="#0A9FAA" strokeWidth={1.2} />
      <text x={130} y={72} textAnchor="middle" fill="#0A9FAA" fontSize={8} fontFamily="DM Sans" fontWeight="700">Chiller</text>
      <text x={130} y={82} textAnchor="middle" fill="#0A6070" fontSize={6.5} fontFamily="JetBrains Mono">heat exchanger</text>
      <line x1={174} y1={39} x2={174} y2={60} stroke="#38BDF8" strokeWidth={1} strokeDasharray="3 2" />
      <line x1={86}  y1={39} x2={86}  y2={60} stroke="#38BDF8" strokeWidth={1} strokeDasharray="3 2" />

      {/* Loop 2: Refrigerant (heat pump) — orange */}
      <text x={10} y={108} fill="#FB923C" fontSize={7} fontFamily="JetBrains Mono">REFRIGERANT  LOOP  (heat pump)</text>

      <circle cx={30} cy={130} r={12} fill="#0A0808" stroke="#FB923C" strokeWidth={1.2} />
      <text x={30} y={126} textAnchor="middle" fill="#FB923C" fontSize={6.5} fontFamily="JetBrains Mono">HV</text>
      <text x={30} y={136} textAnchor="middle" fill="#FB923C" fontSize={6.5} fontFamily="JetBrains Mono">Comp</text>

      <rect x={72}  y={118} width={50} height={24} rx={3} fill="#0A0808" stroke="#FB923C" strokeWidth={1} />
      <text x={97}  y={130} textAnchor="middle" dominantBaseline="middle" fill="#FB923C" fontSize={7.5} fontFamily="DM Sans" fontWeight="600">Condenser</text>

      <rect x={146} y={118} width={50} height={24} rx={3} fill="#0A0808" stroke="#67E8F9" strokeWidth={1} />
      <text x={171} y={130} textAnchor="middle" dominantBaseline="middle" fill="#67E8F9" fontSize={7.5} fontFamily="DM Sans" fontWeight="600">Evaporator</text>

      <line x1={42} y1={130} x2={72} y2={130} stroke="#FB923C" strokeWidth={1} markerEnd="url(#cd-d)" />
      <line x1={122} y1={130} x2={146} y2={130} stroke="#FB923C" strokeWidth={1} markerEnd="url(#cd-d)" />
      <line x1={196} y1={130} x2={218} y2={130} stroke="#67E8F9" strokeWidth={1} markerEnd="url(#cd-b)" />
      <path d="M 218,130 Q 235,130 235,108 Q 235,92 180,92 Q 130,90 130,90"
        fill="none" stroke="#67E8F9" strokeWidth={1} strokeDasharray="3 2" markerEnd="url(#cd-b)" />
      <line x1={130} y1={90} x2={130} y2={60} stroke="#0A9FAA" strokeWidth={1} strokeDasharray="3 2" markerEnd="url(#cd-c)" />

      {/* Expansion valve */}
      <text x={210} y={126} fill="#2A5A6A" fontSize={6.5} fontFamily="JetBrains Mono">TXV</text>

      <line x1={30} y1={118} x2={30} y2={60} stroke="#FB923C" strokeWidth={1} strokeDasharray="3 2" />
      <line x1={30} y1={60} x2={86} y2={60} stroke="#FB923C" strokeWidth={1} strokeDasharray="3 2" markerEnd="url(#cd-d)" />
    </DiagramSvg>
  );
}

// ── Dispatcher ────────────────────────────────────────────────────

const DIAGRAMS: Record<DiagramId, React.ReactNode> = {
  battery_pack:  <BatteryPackDiagram />,
  bms:           <BmsDiagram />,
  contactor:     <ContactorDiagram />,
  dc_contactor:  <DcContactorDiagram />,
  inverter:      <InverterDiagram />,
  motor:         <MotorDiagram />,
  gearbox:       <GearboxDiagram />,
  obc:           <ObcDiagram />,
  charger_port:  <ChargerPortDiagram />,
  dc_port:       <DcPortDiagram />,
  dc_dc:         <DcDcDiagram />,
  lv_bus:        <LvBusDiagram />,
  thermal:       <ThermalDiagram />,
};

export const ComponentDiagram: React.FC<{ id: DiagramId }> = ({ id }) => {
  const diagram = DIAGRAMS[id];
  if (!diagram) return null;
  return (
    <div style={{
      border: '1px solid #1A2740',
      borderRadius: 6,
      overflow: 'hidden',
      marginBottom: 12,
    }}>
      {diagram}
    </div>
  );
};
