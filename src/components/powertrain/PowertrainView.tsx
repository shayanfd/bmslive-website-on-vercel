import React, { useState } from 'react';
import { ComponentDiagram } from './ComponentDiagram';

type ComponentId =
  | 'charger_port' | 'obc' | 'dc_port' | 'dc_contactor'
  | 'battery_pack' | 'bms' | 'contactor'
  | 'inverter' | 'motor' | 'gearbox'
  | 'dc_dc' | 'lv_bus' | 'thermal';

interface ComponentInfo {
  id: ComponentId;
  label: string;
  subtitle: string;
  color: string;
  description: string;
  specs: string[];
  connections: string[];
  engineerNote: string;
}

const COMPONENTS: Record<ComponentId, ComponentInfo> = {
  charger_port: {
    id: 'charger_port',
    label: 'AC Charge Port',
    subtitle: 'J1772 / Type 2 / NACS',
    color: '#38BDF8',
    description:
      'The physical interface for Level 1 (120 V AC, ~1.4 kW) and Level 2 (240 V AC, 7–22 kW) charging. It carries both power conductors and a pilot signal that negotiates the maximum current the EVSE can supply. NACS (Tesla connector) is now the North American standard; Type 2 dominates in Europe.',
    specs: [
      'L1: 120 V / 12–16 A → 1.4–1.9 kW',
      'L2: 240 V / 32–80 A → 7.2–19.2 kW',
      'Pilot: 1 kHz PWM (SAE J1772)',
      'Standards: SAE J1772, IEC 62196-2, NACS',
    ],
    connections: ['OBC (AC power feed)', 'EVSE pilot signal', 'Protective earth (PE)'],
    engineerNote:
      'Pilot duty cycle encodes available current (16–96% = amps × 0.6). At 10% the port switches to digital PLC for ISO 15118 Plug & Charge authentication.',
  },
  obc: {
    id: 'obc',
    label: 'On-Board Charger',
    subtitle: 'AC → DC Conversion',
    color: '#38BDF8',
    description:
      'Converts AC grid power to regulated DC to charge the HV battery. It contains an EMI filter, a PFC (Power Factor Correction) stage, an isolated DC/DC stage, and output regulation. Bidirectional OBCs enable V2G (Vehicle-to-Grid) and V2H (Vehicle-to-Home) export.',
    specs: [
      'Power: 7.2 kW (L2) / 11–22 kW (3-phase)',
      'Input: 85–265 V AC, 50/60 Hz',
      'Output: regulated DC to pack voltage',
      'Efficiency: 93–96%',
    ],
    connections: ['AC Charge Port (AC input)', 'HV Bus / Battery (DC output)', 'BMS (charge-control CAN)', 'Thermal cooling loop'],
    engineerNote:
      'V2G-capable OBCs must meet grid-interconnection standards (IEEE 1547, UL 9741) and support reactive-power control. Bidirectional operation requires full 4-quadrant PFC.',
  },
  dc_port: {
    id: 'dc_port',
    label: 'DC Fast Charge Port',
    subtitle: 'CCS / CHAdeMO / NACS',
    color: '#F59E0B',
    description:
      'Level 3 DC fast charging bypasses the OBC entirely. An external off-board charger delivers regulated DC directly to the HV bus at up to 350 kW. Communication happens over PLC (Power Line Communication) using ISO 15118 or DIN 70121. The BMS controls the charge via target voltage and current setpoints sent to the EVSE.',
    specs: [
      'CCS1/CCS2: up to 350 kW',
      'CHAdeMO: up to 400 kW',
      'NACS: up to 250–350 kW',
      'Voltage: 200–1 000 V DC',
    ],
    connections: ['DC Contactor (feeds HV bus via contactor)', 'BMS via VCU (charge control)', 'EVSE (ISO 15118 PLC)'],
    engineerNote:
      '800 V architecture vehicles (Taycan, IONIQ 6, EV6) can accept 350 kW. 400 V vehicles are limited to ~150 kW unless they include an integrated boost converter.',
  },
  dc_contactor: {
    id: 'dc_contactor',
    label: 'DC Contactor',
    subtitle: 'HV DC Isolation (Charge)',
    color: '#F59E0B',
    description:
      'An electromechanical switch on the DC fast-charge path that closes only after the BMS and EVSE complete their ISO 15118 / DIN 70121 handshake. Unlike AC contactors, it must interrupt up to 400–500 A of DC without a natural zero-crossing — requiring arc-quench chambers or vacuum technology. A precharge resistor limits inrush into the HV bus capacitance.',
    specs: [
      'Rated voltage: up to 1 000 V DC',
      'Rated current: 300–500 A continuous',
      'Interrupting capacity: 2–5 kA peak',
      'Operate / release time: < 10 ms',
    ],
    connections: ['DC Fast Charge Port (input)', 'HV Bus (output)', 'BMS (coil drive & weld-detect)'],
    engineerNote:
      'Weld detection is mandatory in ISO 26262 ASIL-C/D designs. After opening, the BMS checks voltage across the contactor via isolated sensing — if HV persists, it flags a weld fault and locks out future sessions.',
  },
  battery_pack: {
    id: 'battery_pack',
    label: 'Battery Pack',
    subtitle: 'HV Energy Storage',
    color: '#00FF88',
    description:
      'The primary energy store. Lithium-ion cells are arranged into modules, then assembled into a sealed, crash-rated enclosure. The pack includes busbars, cell interconnects, thermal management channels, and the service disconnect plug. Nominal voltage ranges from 350 V (entry EVs) to 800 V (high-performance platforms).',
    specs: [
      'Capacity: 40–150+ kWh',
      'Nominal voltage: 350–800 V',
      'Chemistry: NMC, LFP, NCA',
      'Cell format: cylindrical, prismatic, pouch',
    ],
    connections: ['BMS (cell-level sensing)', 'Main Contactor (HV isolation)', 'Thermal cooling plates', 'Service disconnect'],
    engineerNote:
      'Cell-to-Pack (CTP) designs — used by BYD Blade and CATL — eliminate intermediate module housings, boosting volumetric energy density by 15–50%.',
  },
  bms: {
    id: 'bms',
    label: 'Battery Management System',
    subtitle: 'Cell Monitor & Controller',
    color: '#00CC66',
    description:
      'The intelligence layer of the battery. It measures every cell\'s voltage and temperature at millisecond intervals, estimates SoC and SoH using Coulomb counting + OCV fusion, enforces protection limits by commanding the main contactors, performs passive (or active) cell balancing, and broadcasts pack status over CAN/CAN-FD to the vehicle control unit.',
    specs: [
      'Cell voltage accuracy: ±1–2 mV',
      'Sampling rate: 10–100 ms',
      'Communication: CAN 2.0B / CAN-FD',
      'Balancing: passive (resistive) or active (capacitive)',
    ],
    connections: ['All cells (voltage/temp sense)', 'Main Contactor (control)', 'VCU (CAN bus)', 'Thermal system', 'EVSE (charge negotiation)'],
    engineerNote:
      'Modern BMS ICs (e.g., TI BQ79616) can daisy-chain over isolated SPI, measuring up to 16 cells per IC. This dramatically reduces wiring harness mass versus point-to-point sensing.',
  },
  contactor: {
    id: 'contactor',
    label: 'Main Contactor',
    subtitle: 'HV Isolation & Precharge',
    color: '#FFB800',
    description:
      'Electromechanical switches on both the positive and negative HV rails that connect or isolate the battery from the rest of the drivetrain. A precharge circuit (resistor + precharge contactor) closes first to limit inrush current from charging the inverter\'s large DC bus capacitors — preventing arc welding of the main contactors.',
    specs: [
      'Precharge resistor: 50–100 Ω',
      'Continuous current: 200–500 A',
      'Isolation voltage: > 1 000 V',
      'Operate / release time: < 10 ms',
    ],
    connections: ['Battery pack (HV+, HV−)', 'HV Bus (driven side)', 'BMS (coil drive signal, feedback)'],
    engineerNote:
      'Dual-rail isolation (both + and − contactors) ensures galvanic isolation even if one contactor welds closed. ISO 26262 ASIL-D fault analysis requires contactor weld detection via voltage monitoring.',
  },
  inverter: {
    id: 'inverter',
    label: 'Traction Inverter',
    subtitle: 'DC → 3-phase AC',
    color: '#A78BFA',
    description:
      'Converts HV DC bus voltage to 3-phase AC at variable frequency and amplitude to control motor torque and speed using vector control (Field-Oriented Control). Also rectifies 3-phase AC back to DC during regenerative braking. Modern inverters use Silicon Carbide (SiC) MOSFETs for switching losses ~75% lower than Si-IGBT at high frequencies.',
    specs: [
      'Peak power: 100–350 kW',
      'Switching frequency: 5–20 kHz (Si IGBT), up to 100 kHz (SiC)',
      'Efficiency: > 97% (SiC)',
      'Bus voltage: 400 V or 800 V',
    ],
    connections: ['HV Bus (DC input)', 'Motor (3-phase AC output)', 'VCU / motor controller (torque demand CAN)', 'Resolver / encoder (rotor position)'],
    engineerNote:
      'Field-Oriented Control (FOC) decomposes stator current into torque-producing (q-axis) and flux-producing (d-axis) components. Injecting negative d-axis current enables field weakening, extending top speed beyond the motor\'s base speed.',
  },
  motor: {
    id: 'motor',
    label: 'Electric Motor',
    subtitle: 'PMSM / BLDC',
    color: '#F472B6',
    description:
      'Permanent Magnet Synchronous Motors (PMSM) dominate EV drivetrains for their high power density and flat efficiency map. Rare-earth neodymium magnets are embedded in the rotor; the stator\'s 3-phase windings create a rotating magnetic field that the rotor tracks synchronously. Peak torque is available from 0 RPM — no clutch or torque converter needed.',
    specs: [
      'Peak power: 100–450 kW',
      'Peak torque: 200–700 Nm',
      'Max speed: 15 000–22 000 RPM',
      'Peak efficiency: 94–98%',
    ],
    connections: ['Traction inverter (3-phase AC)', 'Reduction gearbox (mechanical shaft)', 'Resolver or Hall sensors (position feedback)', 'Thermal water jacket'],
    engineerNote:
      'Induction motors (used in early Tesla Model S/X) are simpler but less efficient at partial load. Dual-motor configs pair a PMSM rear with an induction front for efficiency-optimized torque split.',
  },
  gearbox: {
    id: 'gearbox',
    label: 'Reduction Gearbox',
    subtitle: 'Single-speed fixed ratio',
    color: '#FB923C',
    description:
      'EVs use a single fixed-ratio reduction gearbox because the electric motor produces full torque from 0 RPM and operates efficiently across a wide RPM range — eliminating the need for multi-speed shifting. The gearbox multiplies torque at the wheel while stepping down RPM from motor speed (~15 000 RPM) to driveshaft speed (~1 500 RPM). An integrated differential splits torque to left and right wheels.',
    specs: [
      'Gear ratio: 8 : 1 – 11 : 1 typical',
      'Integrated differential: yes',
      'Lubrication: oil bath (sealed, serviceable)',
      'Efficiency: > 97%',
    ],
    connections: ['Motor shaft (high-speed input)', 'Drive axle / half-shafts (output)', 'Oil thermal circuit (sometimes shared with motor)'],
    engineerNote:
      'Porsche Taycan uses a 2-speed rear gearbox: first gear for maximum launch torque, second for efficient high-speed cruising. Most EVs skip this complexity by using a higher-power motor instead.',
  },
  dc_dc: {
    id: 'dc_dc',
    label: 'DC-DC Converter',
    subtitle: 'HV → 12 V LV Conversion',
    color: '#4ADE80',
    description:
      'Steps down the 400 V (or 800 V) HV bus to 12–14.4 V DC for all low-voltage vehicle systems: lighting, HVAC blower, power steering, infotainment, telematics, and the ~100 control ECUs in a modern EV. It replaces the alternator found in ICE vehicles and continuously keeps the 12 V auxiliary battery charged.',
    specs: [
      'Input: 200–850 V DC (HV bus)',
      'Output: 12–14.4 V DC',
      'Power: 1–3 kW continuous',
      'Efficiency: 92–96%',
    ],
    connections: ['HV Bus (high-voltage input)', '12 V LV Bus (output)', 'All LV ECUs and accessories'],
    engineerNote:
      'The 12 V battery is still retained as a fail-safe buffer — it powers hazard lights, door locks, and the BMS wake-up circuit even when the HV system is de-energized or faulted.',
  },
  lv_bus: {
    id: 'lv_bus',
    label: '12 V LV Bus',
    subtitle: 'Low-Voltage Auxiliaries',
    color: '#86EFAC',
    description:
      'The low-voltage power distribution network that supplies all vehicle control ECUs, body electronics, HVAC blower, lighting, power steering controller, infotainment, and cameras. The 12 V lead-acid (or LFP) auxiliary battery buffers transient loads and provides fail-safe power if the DC-DC converter goes offline.',
    specs: [
      'Nominal voltage: 12–14.4 V',
      'Battery: 12 V lead-acid or 12 V LFP',
      'Bus current: up to 150–200 A peak',
      'Distribution: smart junction box / fuse box',
    ],
    connections: ['DC-DC Converter (primary feed)', '12 V auxiliary battery (buffer)', 'All LV ECUs, lighting, HVAC, steering'],
    engineerNote:
      'Some OEMs (e.g., BYD, NIO) are migrating to 48 V LV architecture to reduce copper harness mass — at the same power, 48 V requires 4× less current than 12 V, shrinking wire gauges significantly.',
  },
  thermal: {
    id: 'thermal',
    label: 'Thermal Management System',
    subtitle: 'Liquid Cooling + Heat Pump',
    color: '#67E8F9',
    description:
      'An integrated liquid cooling system maintains the battery, inverter, and motor within their optimal temperature ranges. The battery coolant loop runs through channels in the pack floor; a refrigerant circuit (heat pump) provides cabin heating and cooling while recovering waste heat from drivetrain components in cold conditions — dramatically improving winter range versus resistive heating.',
    specs: [
      'Battery optimal: 15–35 °C',
      'Coolant: 50/50 water-glycol, pH 7–8',
      'Inverter: direct liquid cold plate',
      'Heat pump COP: 2–3 × vs resistive heat',
    ],
    connections: ['HV Bus (power for compressor, pumps, PTC heater)', 'Battery pack (cooling channels / cold plates)', 'Inverter (cold plate)', 'Motor (water jacket)', 'Cabin HVAC (refrigerant loop)', 'Radiator / heat exchanger (ambient rejection)'],
    engineerNote:
      'Cell-level thermal uniformity is critical: a > 5 °C gradient across a pack accelerates differential aging. Immersion cooling (Lucid Air) achieves the best uniformity but requires dielectric fluid management.',
  },
};

// SVG block geometry
interface SvgBlock {
  id: ComponentId;
  x: number;
  y: number;
  w: number;
  h: number;
}

const SVG_BLOCKS: SvgBlock[] = [
  // AC charging path (top-left)
  { id: 'charger_port', x: 10,  y: 10,  w: 108, h: 44 },
  { id: 'obc',          x: 10,  y: 64,  w: 108, h: 44 },
  // DC fast charging path (bottom-left)
  { id: 'dc_port',      x: 10,  y: 148, w: 108, h: 48 },
  { id: 'dc_contactor', x: 128, y: 148, w: 90,  h: 48 },
  // Battery stack: main contactor → battery → BMS (centered at x=331)
  { id: 'contactor',    x: 292, y: 100, w: 78,  h: 44 },
  { id: 'battery_pack', x: 272, y: 155, w: 118, h: 62 },
  { id: 'bms',          x: 272, y: 228, w: 118, h: 46 },
  // Drivetrain (right of HV bus)
  { id: 'inverter',     x: 420, y: 100, w: 110, h: 48 },
  { id: 'motor',        x: 550, y: 90,  w: 106, h: 72 },
  { id: 'gearbox',      x: 676, y: 104, w: 80,  h: 46 },
  // LV systems (below drivetrain)
  { id: 'dc_dc',        x: 420, y: 204, w: 110, h: 46 },
  { id: 'lv_bus',       x: 550, y: 204, w: 106, h: 46 },
  // Thermal banner
  { id: 'thermal',      x: 128, y: 278, w: 628, h: 34 },
];

// HV bus: horizontal line at y=88, starting where OBC output meets it
const HV_BUS_Y = 88;
const HV_BUS_X1 = 118;
const HV_BUS_X2 = 778;

const FLOW_SCENARIOS = [
  {
    id: 'l2_charge',
    title: 'AC Level 2 Charging',
    color: '#38BDF8',
    icon: '🔌',
    path: ['AC Charge Port', 'OBC', 'HV Bus', 'Main Contactor', 'Battery Pack'],
    description: 'Grid AC enters the AC port, is rectified and regulated by the OBC, then flows through the main contactor into the battery pack. The BMS controls charge current via CAN commands to the OBC.',
  },
  {
    id: 'dc_fast',
    title: 'DC Fast Charging',
    color: '#F59E0B',
    icon: '⚡',
    path: ['DC Fast Port', 'DC Contactor', 'HV Bus', 'Main Contactor', 'Battery Pack'],
    description: 'External charger delivers regulated DC through the DC Contactor directly onto the HV bus, bypassing the OBC. The BMS negotiates voltage and current limits with the EVSE over ISO 15118 PLC, then closes the DC contactor after handshake.',
  },
  {
    id: 'driving',
    title: 'Driving (Discharge)',
    color: '#00FF88',
    icon: '🚗',
    path: ['Battery Pack', 'Main Contactor', 'HV Bus', 'Inverter', 'Motor', 'Gearbox', 'Wheels'],
    description: 'Battery discharges through the main contactor onto the HV bus. The inverter converts DC to 3-phase AC using FOC, driving the motor. The gearbox reduces RPM and multiplies torque to the wheels.',
  },
  {
    id: 'regen',
    title: 'Regenerative Braking',
    color: '#A78BFA',
    icon: '🔄',
    path: ['Wheels', 'Motor (generator)', 'Inverter (rectifier)', 'HV Bus', 'Battery Pack'],
    description: 'The motor acts as a generator during deceleration. The inverter rectifies 3-phase AC back to DC and feeds it onto the HV bus. The BMS accepts the regenerated current into the battery, recovering kinetic energy.',
  },
];

function BlockRect({
  block,
  selected,
  onClick,
}: {
  block: SvgBlock;
  selected: boolean;
  onClick: () => void;
}) {
  const info = COMPONENTS[block.id];
  const cx = block.x + block.w / 2;
  const cy = block.y + block.h / 2;

  return (
    <g onClick={onClick} style={{ cursor: 'pointer' }}>
      <rect
        x={block.x}
        y={block.y}
        width={block.w}
        height={block.h}
        rx={6}
        ry={6}
        fill={selected ? `${info.color}22` : '#0C1120'}
        stroke={selected ? info.color : '#1E3A5F'}
        strokeWidth={selected ? 1.5 : 1}
        style={{ transition: 'all 0.15s ease' }}
      />
      {selected && (
        <rect
          x={block.x}
          y={block.y}
          width={block.w}
          height={block.h}
          rx={6}
          ry={6}
          fill="none"
          stroke={info.color}
          strokeWidth={2}
          opacity={0.4}
          style={{ filter: `drop-shadow(0 0 6px ${info.color})` }}
        />
      )}
      <text
        x={cx}
        y={cy - (info.subtitle ? 6 : 0)}
        textAnchor="middle"
        dominantBaseline="middle"
        fill={selected ? info.color : '#C8D8E8'}
        fontSize={block.w > 90 ? 10 : 9}
        fontFamily="DM Sans"
        fontWeight="600"
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        {info.label}
      </text>
      {info.subtitle && (
        <text
          x={cx}
          y={cy + 9}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={selected ? `${info.color}AA` : '#3A5A7A'}
          fontSize={7.5}
          fontFamily="JetBrains Mono"
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          {info.subtitle}
        </text>
      )}
    </g>
  );
}

function PowertrainDiagram({
  selected,
  onSelect,
}: {
  selected: ComponentId | null;
  onSelect: (id: ComponentId | null) => void;
}) {
  // Derived center x for the battery stack (contactor / battery / bms column)
  const BAT_CX = 331; // contactor center x=292+39, battery center x=272+59=331
  const INV_CX = 475; // inverter center x=420+55
  const DC_CTR_CX = 173; // dc_contactor center x=128+45

  return (
    <svg
      viewBox="0 0 800 315"
      width="100%"
      style={{ display: 'block', userSelect: 'none' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onSelect(null);
      }}
    >
      <defs>
        <marker id="arrow-dim" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto">
          <path d="M0,0 L0,5 L7,2.5 Z" fill="#1E3A5F" />
        </marker>
        <marker id="arrow-green" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto">
          <path d="M0,0 L0,5 L7,2.5 Z" fill="#00994D" />
        </marker>
        <marker id="arrow-blue" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto">
          <path d="M0,0 L0,5 L7,2.5 Z" fill="#1E6A8A" />
        </marker>
        <marker id="arrow-amber" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto">
          <path d="M0,0 L0,5 L7,2.5 Z" fill="#A07800" />
        </marker>
        <marker id="arrow-amber-up" markerWidth="7" markerHeight="7" refX="2.5" refY="0" orient="auto">
          <path d="M0,7 L7,7 L3.5,0 Z" fill="#A07800" />
        </marker>
      </defs>

      {/* ── HV Bus (drawn first, renders behind blocks) ─── */}
      <line x1={HV_BUS_X1} y1={HV_BUS_Y} x2={HV_BUS_X2} y2={HV_BUS_Y} stroke="#FFB80050" strokeWidth={5} />
      <line x1={HV_BUS_X1} y1={HV_BUS_Y} x2={HV_BUS_X2} y2={HV_BUS_Y} stroke="#FFB800" strokeWidth={1} strokeDasharray="6 3" opacity={0.55} />
      <text x={HV_BUS_X1 - 4} y={HV_BUS_Y - 6} textAnchor="end" fill="#FFB80070" fontSize={7.5} fontFamily="JetBrains Mono">HV BUS</text>

      {/* ── HV → DC-DC dashed vertical (drawn BEFORE inverter so inverter renders on top) */}
      <line
        x1={INV_CX - 10} y1={HV_BUS_Y}
        x2={INV_CX - 10} y2={204}
        stroke="#2A6A4A" strokeWidth={1}
        strokeDasharray="4 2"
        markerEnd="url(#arrow-dim)"
      />

      {/* ── Connection lines ────────────────────────────── */}

      {/* 1. AC Charge Port → OBC (vertical down) */}
      <line x1={64} y1={54} x2={64} y2={64} stroke="#1E5A7A" strokeWidth={1} markerEnd="url(#arrow-blue)" />

      {/* 2. OBC → HV Bus (horizontal right, OBC right-edge feeds directly into bus start) */}
      <line x1={118} y1={86} x2={HV_BUS_X1} y2={HV_BUS_Y} stroke="#1E5A7A" strokeWidth={1} markerEnd="url(#arrow-blue)" />

      {/* 3. DC Port → DC Contactor (horizontal right) */}
      <line x1={118} y1={172} x2={128} y2={172} stroke="#A07800" strokeWidth={1.2} markerEnd="url(#arrow-amber)" />

      {/* 4. DC Contactor → HV Bus (vertical up from top-center of DC contactor) */}
      <line
        x1={DC_CTR_CX} y1={148}
        x2={DC_CTR_CX} y2={HV_BUS_Y + 2}
        stroke="#A07800" strokeWidth={1.2}
        markerEnd="url(#arrow-amber)"
      />

      {/* 5. HV Bus → Main Contactor (vertical down — discharge: bus feeds contactor) */}
      <line
        x1={BAT_CX} y1={HV_BUS_Y}
        x2={BAT_CX} y2={100}
        stroke="#00994D" strokeWidth={1.2}
        markerEnd="url(#arrow-green)"
      />
      {/* 5b. Main Contactor → HV Bus (reverse, dashed — charging direction) */}
      <line
        x1={BAT_CX - 8} y1={100}
        x2={BAT_CX - 8} y2={HV_BUS_Y + 2}
        stroke="#00994D" strokeWidth={1}
        strokeDasharray="3 2"
        markerEnd="url(#arrow-green)"
      />

      {/* 6. Main Contactor → Battery Pack (vertical down) */}
      <line
        x1={BAT_CX} y1={144}
        x2={BAT_CX} y2={155}
        stroke="#00994D" strokeWidth={1.2}
        markerEnd="url(#arrow-green)"
      />
      {/* 6b. Battery → Main Contactor (reverse dashed) */}
      <line
        x1={BAT_CX - 8} y1={155}
        x2={BAT_CX - 8} y2={144}
        stroke="#00994D" strokeWidth={1}
        strokeDasharray="3 2"
        markerEnd="url(#arrow-green)"
      />

      {/* 7. Battery → BMS (dashed control line, downward) */}
      <line x1={BAT_CX} y1={217} x2={BAT_CX} y2={228} stroke="#006644" strokeWidth={1} strokeDasharray="3 2" markerEnd="url(#arrow-dim)" />

      {/* 8. HV Bus → Inverter (vertical down) */}
      <line x1={INV_CX} y1={HV_BUS_Y} x2={INV_CX} y2={100} stroke="#7A5AAA" strokeWidth={1.2} markerEnd="url(#arrow-dim)" />

      {/* 9. Inverter → Motor (horizontal right, 3-phase AC) */}
      <line x1={530} y1={124} x2={550} y2={126} stroke="#7A3A6A" strokeWidth={1.2} markerEnd="url(#arrow-dim)" />

      {/* 10. Motor → Gearbox (horizontal right) */}
      <line x1={656} y1={126} x2={676} y2={127} stroke="#8A5A2A" strokeWidth={1.2} markerEnd="url(#arrow-dim)" />

      {/* 11. Gearbox → Wheels (arrow right) */}
      <line x1={756} y1={127} x2={774} y2={127} stroke="#4A4A4A" strokeWidth={1.5} markerEnd="url(#arrow-dim)" />
      <text x={775} y={131} fill="#2A4A6A" fontSize={8} fontFamily="DM Sans">▷</text>

      {/* 12. DC-DC → LV Bus (horizontal right) */}
      <line x1={530} y1={227} x2={550} y2={227} stroke="#2A6A4A" strokeWidth={1} markerEnd="url(#arrow-dim)" />

      {/* 13. HV Bus → Thermal (dashed cyan, vertical — HV powers compressor/pump/heater)
              x=224 is clear of all blocks from y=88 to y=278 */}
      <line
        x1={224} y1={HV_BUS_Y}
        x2={224} y2={278}
        stroke="#67E8F9" strokeWidth={1}
        strokeDasharray="4 3"
        opacity={0.5}
      />
      {/* small arrowhead pointing into thermal top */}
      <polygon points="220,274 228,274 224,280" fill="#67E8F966" />

      {/* ── Component blocks (rendered on top of all lines) ─ */}
      {SVG_BLOCKS.map((b) => (
        <BlockRect
          key={b.id}
          block={b}
          selected={selected === b.id}
          onClick={() => onSelect(selected === b.id ? null : b.id)}
        />
      ))}

      {/* "Wheels" label at far right */}
      <text x={775} y={120} fill="#1E3A5F" fontSize={8} fontFamily="DM Sans" textAnchor="start">Wheels</text>

      {/* Legend labels for the two vertical stack sections */}
      <text x={BAT_CX} y={97} textAnchor="middle" fill="#00994D44" fontSize={6.5} fontFamily="JetBrains Mono">↕ bidirectional</text>
    </svg>
  );
}

function ComponentDetailPanel({ id }: { id: ComponentId }) {
  const info = COMPONENTS[id];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Header */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <div
            style={{
              width: 10, height: 10, borderRadius: '50%',
              background: info.color,
              boxShadow: `0 0 8px ${info.color}`,
            }}
          />
          <span style={{ fontFamily: 'Space Grotesk', fontSize: 15, fontWeight: 700, color: '#E8F4FF' }}>
            {info.label}
          </span>
        </div>
        <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: info.color, opacity: 0.8 }}>
          {info.subtitle}
        </div>
      </div>

      {/* Working principle diagram */}
      <ComponentDiagram id={id} />

      {/* Description */}
      <p style={{ fontFamily: 'DM Sans', fontSize: 12, lineHeight: 1.6, color: '#8BAAC0' }}>
        {info.description}
      </p>

      {/* Specs */}
      <div>
        <div style={{ fontFamily: 'DM Sans', fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: '#3A6A8A', textTransform: 'uppercase', marginBottom: 6 }}>
          Key Specs
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {info.specs.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: info.color, marginTop: 2 }}>›</span>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: '#6A9AAA', lineHeight: 1.5 }}>{s}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Connections */}
      <div>
        <div style={{ fontFamily: 'DM Sans', fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', color: '#3A6A8A', textTransform: 'uppercase', marginBottom: 6 }}>
          Interfaces
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {info.connections.map((c, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
              <span style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#3A6A8A', marginTop: 2 }}>↔</span>
              <span style={{ fontFamily: 'DM Sans', fontSize: 11, color: '#5A8A9A', lineHeight: 1.4 }}>{c}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Engineer note */}
      <div
        style={{
          background: '#0A1828',
          border: '1px solid #1E3A5F',
          borderLeft: `3px solid ${info.color}`,
          borderRadius: 6,
          padding: '8px 10px',
        }}
      >
        <div style={{ fontFamily: 'DM Sans', fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', color: '#3A6A8A', textTransform: 'uppercase', marginBottom: 4 }}>
          Engineer's Note
        </div>
        <p style={{ fontFamily: 'DM Sans', fontSize: 11, lineHeight: 1.55, color: '#6A9AAA', margin: 0 }}>
          {info.engineerNote}
        </p>
      </div>
    </div>
  );
}

function EmptyDetailPanel() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 8, padding: 20 }}>
      <div style={{ fontSize: 28, opacity: 0.3 }}>⚡</div>
      <p style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#2A4A6A', textAlign: 'center', maxWidth: 180, lineHeight: 1.5 }}>
        Click any component in the diagram to see detailed specs and explanations.
      </p>
    </div>
  );
}

export const PowertrainView: React.FC = () => {
  const [selected, setSelected] = useState<ComponentId | null>(null);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 16px 80px', display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* Page header */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: '#3A6A8A', letterSpacing: '0.12em' }}>
            SYSTEM · ARCHITECTURE
          </span>
          <div style={{ flex: 1, height: 1, background: '#1A2740' }} />
        </div>
        <h1 style={{ fontFamily: 'Space Grotesk', fontSize: 22, fontWeight: 700, color: '#E8F4FF', margin: 0 }}>
          EV Powertrain Architecture
        </h1>
        <p style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#5A7A9A', marginTop: 6, lineHeight: 1.5 }}>
          A full battery-electric drivetrain converts stored electrochemical energy into wheel torque through a chain of high-efficiency power-conversion stages. Click any block to explore its role, specifications, and engineering tradeoffs.
        </p>
      </div>

      {/* Main diagram + detail panel */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 320px',
          gap: 16,
          alignItems: 'start',
        }}
        className="stack-on-phone"
      >
        {/* Diagram card */}
        <div
          style={{
            background: '#0C1120',
            border: '1px solid #1A2740',
            borderRadius: 12,
            padding: '16px 12px',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontFamily: 'DM Sans', fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#3A6A8A' }}>
              Interactive System Diagram
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 20, height: 2, background: '#FFB800', opacity: 0.6 }} />
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#5A7A4A' }}>HV Bus</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 16, height: 1, background: '#00994D' }} />
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#3A6A4A' }}>Power flow</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 16, height: 1, background: '#0E9FAA', borderTop: '1px dashed #0E9FAA' }} />
                <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#2A5A6A' }}>Thermal</span>
              </div>
            </div>
          </div>
          {/* Too detailed to shrink to a phone: keep it legible and let it scroll inside its card */}
          <div style={{ overflowX: 'auto' }}>
            <div style={{ minWidth: 640 }}>
              <PowertrainDiagram selected={selected} onSelect={setSelected} />
            </div>
          </div>
        </div>

        {/* Detail panel */}
        <div
          style={{
            background: '#0C1120',
            border: `1px solid ${selected ? `${COMPONENTS[selected].color}44` : '#1A2740'}`,
            borderRadius: 12,
            padding: 16,
            minHeight: 300,
            transition: 'border-color 0.2s ease',
          }}
        >
          {selected ? <ComponentDetailPanel id={selected} /> : <EmptyDetailPanel />}
        </div>
      </div>

      {/* Power flow scenarios */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <span style={{ fontFamily: 'DM Sans', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#3A6A8A' }}>
            Power Flow Scenarios
          </span>
          <div style={{ flex: 1, height: 1, background: '#1A2740' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          {FLOW_SCENARIOS.map((s) => (
            <div
              key={s.id}
              style={{
                background: '#0C1120',
                border: `1px solid ${s.color}33`,
                borderRadius: 10,
                padding: 14,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{ fontSize: 16 }}>{s.icon}</span>
                <span style={{ fontFamily: 'Space Grotesk', fontSize: 13, fontWeight: 700, color: '#E8F4FF' }}>
                  {s.title}
                </span>
              </div>

              {/* Path chips */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 10 }}>
                {s.path.map((step, i) => (
                  <React.Fragment key={i}>
                    <span
                      style={{
                        fontFamily: 'JetBrains Mono',
                        fontSize: 8.5,
                        color: s.color,
                        background: `${s.color}18`,
                        border: `1px solid ${s.color}44`,
                        borderRadius: 4,
                        padding: '2px 5px',
                      }}
                    >
                      {step}
                    </span>
                    {i < s.path.length - 1 && (
                      <span style={{ fontFamily: 'JetBrains Mono', fontSize: 8, color: '#2A4A6A', alignSelf: 'center' }}>→</span>
                    )}
                  </React.Fragment>
                ))}
              </div>

              <p style={{ fontFamily: 'DM Sans', fontSize: 11, lineHeight: 1.55, color: '#5A8AAA', margin: 0 }}>
                {s.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Key numbers reference */}
      <div
        style={{
          background: '#0C1120',
          border: '1px solid #1A2740',
          borderRadius: 12,
          padding: '16px 20px',
        }}
      >
        <div style={{ fontFamily: 'DM Sans', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#3A6A8A', marginBottom: 14 }}>
          Key Engineering Numbers
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
          {[
            { label: 'HV Bus Voltage', value: '400 V / 800 V', note: 'platform dependent', color: '#FFB800' },
            { label: 'Cell Voltage Range', value: '2.5 – 4.2 V', note: 'NMC typical', color: '#00FF88' },
            { label: 'Peak Inverter Eff.', value: '> 97%', note: 'SiC MOSFET topology', color: '#A78BFA' },
            { label: 'Motor Peak Eff.', value: '94 – 98%', note: 'PMSM at optimal load', color: '#F472B6' },
            { label: 'DC Fast Charge Max', value: '350 kW', note: 'CCS2 / Megawatt next', color: '#F59E0B' },
            { label: 'Regen Efficiency', value: '65 – 75%', note: 'of kinetic energy recovered', color: '#38BDF8' },
          ].map((n) => (
            <div key={n.label} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 16, fontWeight: 700, color: n.color }}>
                {n.value}
              </div>
              <div style={{ fontFamily: 'DM Sans', fontSize: 11, fontWeight: 600, color: '#8AAAC0' }}>{n.label}</div>
              <div style={{ fontFamily: 'JetBrains Mono', fontSize: 9, color: '#2A4A6A' }}>{n.note}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
