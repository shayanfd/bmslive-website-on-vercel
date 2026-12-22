export type ScenarioGroup = 'fault' | 'charging' | 'driving' | 'temperature' | 'calendar' | 'cycle';

export type Scenario =
  // Fault Protection (original 7 + dc_fast_charging)
  | 'normal' | 'charging' | 'overcharge' | 'dc_fast_charging'
  | 'cell_imbalance' | 'overtemperature' | 'deep_discharge' | 'thermal_runaway'
  // Charging group
  | 'cold_pack_fast_charge' | 'hot_pack_fast_charge'
  // Driving group
  | 'normal_driving' | 'aggressive_driving'
  // Temperature group
  | 'cold_soak_overnight' | 'charging_frozen' | 'heat_soak' | 'parking_sun'
  // Calendar aging group
  | 'high_soc_storage' | 'low_soc_storage' | 'high_temp_storage' | 'long_term_parking'
  // Cycle aging group
  | 'deep_cycles' | 'shallow_cycles' | 'high_crate_cycles'
  | 'frequent_fast_charging' | 'partial_soc_cycling';

export type WaveformMode = 'voltage_time' | 'soh_months' | 'soh_cycles';

export function getWaveformMode(scenario: Scenario): WaveformMode {
  if (['high_soc_storage','low_soc_storage','high_temp_storage','long_term_parking'].includes(scenario)) return 'soh_months';
  if (['deep_cycles','shallow_cycles','high_crate_cycles','frequent_fast_charging','partial_soc_cycling'].includes(scenario)) return 'soh_cycles';
  return 'voltage_time';
}

export interface ScenarioDef {
  id: Scenario;
  group: ScenarioGroup;
  label: string;
  sublabel: string;
  icon: string;
  teaser: string;
  tooltip: string;
  color: 'green' | 'blue' | 'red' | 'amber' | 'critical';
}

export const SCENARIO_GROUPS: { id: ScenarioGroup; label: string; icon: string }[] = [
  { id: 'fault',       label: 'Fault Protection', icon: '⚡' },
  { id: 'charging',    label: 'Charging',          icon: '🔌' },
  { id: 'driving',     label: 'Driving',           icon: '🚗' },
  { id: 'temperature', label: 'Temperature',       icon: '🌡' },
  { id: 'calendar',    label: 'Calendar Aging',    icon: '📅' },
  { id: 'cycle',       label: 'Cycle Aging',       icon: '🔄' },
];

export const SCENARIOS: ScenarioDef[] = [
  // ── FAULT PROTECTION ──
  { id: 'normal',            group: 'fault', label: 'Normal',          sublabel: '',           icon: '◉',  teaser: 'All systems healthy',        tooltip: 'Baseline healthy operation — all cells balanced, temperature nominal, no faults.', color: 'green' },
  { id: 'charging',          group: 'fault', label: 'L2 Charging',     sublabel: '',           icon: '⚡',  teaser: 'Watch SOC climb to 95%',     tooltip: 'Simulates a 6.6kW Level 2 charging session. Watch cells fill and BMS stop the charger at completion.', color: 'blue' },
  { id: 'dc_fast_charging',  group: 'fault', label: 'DC Fast Charge',  sublabel: '350A',       icon: '🔋',  teaser: '350A — CC→CV taper',          tooltip: 'DC fast charging pushes up to 350A. BMS monitors temp and voltage per cell, tapering current as cells approach full charge (CC→CV).', color: 'blue' },
  { id: 'overcharge',        group: 'fault', label: 'Overcharge',      sublabel: '',           icon: '↑',   teaser: 'See BMS cut the charger',    tooltip: 'Overcharging causes lithium plating and can lead to cell swelling or fire. The BMS cuts the charger instantly.', color: 'red' },
  { id: 'cell_imbalance',    group: 'fault', label: 'Cell Imbalance',  sublabel: '+ Balancing',icon: '≠',   teaser: 'Watch BMS equalize cells',   tooltip: 'Cell imbalance is the #1 cause of premature battery death. The BMS uses balancing resistors to equalize cells.', color: 'amber' },
  { id: 'overtemperature',   group: 'fault', label: 'Overtemp',        sublabel: '',           icon: '🌡',  teaser: 'BMS throttles then halts',   tooltip: 'EV batteries lose 20% capacity when repeatedly charged above 45°C. The BMS throttles or stops charging to protect cells.', color: 'amber' },
  { id: 'deep_discharge',    group: 'fault', label: 'Deep Discharge',  sublabel: '',           icon: '↓',   teaser: 'BMS cuts load at 3.0V',      tooltip: 'Discharging below 3.0V/cell permanently damages lithium cells. Your BMS\'s low-voltage cutoff protects against this.', color: 'red' },
  { id: 'thermal_runaway',   group: 'fault', label: 'Thermal Runaway', sublabel: '⚠ Boss',     icon: '☢',   teaser: 'Emergency shutdown!',        tooltip: 'This is why BMS temperature monitoring is non-negotiable in modern EVs. A chain reaction that can destroy the pack.', color: 'critical' },
  // ── CHARGING ──
  { id: 'cold_pack_fast_charge', group: 'charging', label: 'Cold Pack Fast Charge', sublabel: '8°C pack', icon: '❄⚡', teaser: 'BMS throttles below 15°C', tooltip: 'Lithium-ion cells can be permanently damaged by fast charging when cold. Lithium plating occurs below 10°C — metallic lithium deposits form on the anode. The BMS uses a thermal derating curve to protect cells.', color: 'blue' },
  { id: 'hot_pack_fast_charge',  group: 'charging', label: 'Hot Pack Fast Charge',  sublabel: '44°C pack', icon: '🔥⚡', teaser: 'Charging after hard driving', tooltip: 'Fast charging a hot pack doubles the heat load. Above 45°C, lithium-ion cells suffer accelerated electrolyte decomposition. The BMS enforces derating in both directions — cold AND hot.', color: 'amber' },
  // ── DRIVING ──
  { id: 'normal_driving',    group: 'driving', label: 'Normal Driving',    sublabel: '', icon: '🚗', teaser: 'Highway cruise, smooth discharge', tooltip: 'During normal driving, the BMS manages discharge rate to stay within the cell\'s continuous current rating. It monitors each cell\'s voltage sag under load — a cell that sags more than neighbors indicates higher internal resistance.', color: 'green' },
  { id: 'aggressive_driving',group: 'driving', label: 'Aggressive Driving', sublabel: 'Track mode', icon: '🏎', teaser: 'High C-rate stress test', tooltip: 'High C-rate discharging generates heat proportional to I²×R. At 3C, ohmic heating is 9× greater than 1C. This is why EVs "go into limp mode" on a track — the BMS is protecting the pack.', color: 'red' },
  // ── TEMPERATURE ──
  { id: 'cold_soak_overnight',group: 'temperature', label: 'Cold Soak Overnight', sublabel: '-10°C', icon: '❄🌙', teaser: 'Pack sat at -10°C all night', tooltip: 'Cold temperatures dramatically increase internal resistance — sometimes 3–5×. This means less power available, slower lithium-ion diffusion, and artificially low voltage readings. One of the hardest BMS engineering problems.', color: 'blue' },
  { id: 'charging_frozen',    group: 'temperature', label: 'Charging Frozen Battery', sublabel: '-15°C', icon: '❄⛔', teaser: 'Plugging in at -15°C', tooltip: 'Charging a frozen lithium-ion battery is one of the most dangerous things you can do. Below 0°C, lithium ions cannot properly intercalate into the anode — metallic lithium plates on the surface, creating dendrites.', color: 'red' },
  { id: 'heat_soak',          group: 'temperature', label: 'Heat Soak After Drive', sublabel: '', icon: '☀🚗', teaser: 'Parked hot — heat soaks battery', tooltip: 'After aggressive driving, power electronics radiate heat that transfers into the battery pack even after the car is off. Each hour above 40°C at rest permanently accelerates electrolyte decomposition.', color: 'amber' },
  { id: 'parking_sun',        group: 'temperature', label: 'Parking in Sun', sublabel: '45°C ambient', icon: '☀🅿', teaser: 'Phoenix summer — 70°C cabin', tooltip: 'A car interior in direct sun can reach 70°C+ in 30 minutes. At these temperatures, lithium-ion electrolyte decomposes rapidly. Nissan Leaf owners in Arizona reported 30% capacity loss in 3 years — no active thermal management.', color: 'amber' },
  // ── CALENDAR AGING ──
  { id: 'high_soc_storage',  group: 'calendar', label: 'High SOC Storage', sublabel: '95% × 3yrs', icon: '🔋📅', teaser: 'Stored at 95% for 3 years', tooltip: 'Storing a lithium-ion battery at high SOC accelerates aging. At high voltages, the cathode is in a highly oxidized, energetically unstable state. Storing at 95% vs 50% SOC can double the rate of calendar aging.', color: 'red' },
  { id: 'low_soc_storage',   group: 'calendar', label: 'Low SOC Storage',  sublabel: '8% SOC', icon: '🪫📅', teaser: 'Copper dissolution risk', tooltip: 'Storing lithium-ion cells below 2.5V/cell triggers copper dissolution — copper dissolves into the electrolyte and re-deposits as dendrites on the separator, causing internal short circuits.', color: 'amber' },
  { id: 'high_temp_storage', group: 'calendar', label: 'High Temp Storage', sublabel: '35°C garage', icon: '🌡📅', teaser: 'Arrhenius: 2× aging per +10°C', tooltip: 'Chemical degradation follows the Arrhenius equation — reaction rates roughly double for every 10°C increase. A pack stored at 35°C ages approximately 2× faster than at 25°C. Underground parking can save 20+ percentage points of SOH over 5 years.', color: 'red' },
  { id: 'long_term_parking', group: 'calendar', label: 'Long-Term Parking', sublabel: '3-week trip', icon: '🅿⏱', teaser: 'Airport parking — factors combine', tooltip: 'Long-term parking compounds: high SOC stresses the cathode, warm temperatures accelerate reactions, and self-discharge slowly drains the pack. Ideal storage: charge to 50%, park in a cool location.', color: 'blue' },
  // ── CYCLE AGING ──
  { id: 'deep_cycles',          group: 'cycle', label: 'Deep Cycles',         sublabel: '100%→0%', icon: '🔋↕', teaser: 'Full charge to empty — fastest degradation', tooltip: 'Deep cycling (100%→0%) expands and contracts the anode graphite to its maximum extent each cycle, causing mechanical stress. At 100% DoD, cycle life is typically 30–40% shorter than at 80% DoD.', color: 'red' },
  { id: 'shallow_cycles',       group: 'cycle', label: 'Shallow Cycles',      sublabel: '40%→80%', icon: '🔋↔', teaser: 'The optimal daily charging habit', tooltip: 'Shallow cycling between 40–80% SOC keeps cells in the middle of their voltage range — far from the electrochemical stress zones at the extremes. The single best habit an EV owner can develop.', color: 'green' },
  { id: 'high_crate_cycles',    group: 'cycle', label: 'High C-Rate Cycles',  sublabel: '3C rate', icon: '⚡⚡⚡', teaser: 'Frequent full-power discharges', tooltip: 'At 3C, ohmic heating is 9× greater than at 1C. This directly accelerates electrolyte decomposition and SEI growth. The core tradeoff in high-performance EV design: power vs longevity.', color: 'amber' },
  { id: 'frequent_fast_charging', group: 'cycle', label: 'Frequent Fast Charging', sublabel: 'Daily DC', icon: '🔌⏱', teaser: 'Daily DC fast charging impact', tooltip: 'Real-world studies show batteries charged frequently at DC fast chargers lose 5–10% more capacity per year than those primarily charged at home. Use DC fast charging for road trips, not daily use.', color: 'amber' },
  { id: 'partial_soc_cycling',  group: 'cycle', label: 'Partial SOC Cycling', sublabel: '55%→45%', icon: '🔋〰', teaser: 'Urban micro-cycling — gentle', tooltip: 'Partial SOC cycling is the gentlest form of cycling. City EV drivers who top up 10–15% every night often have exceptional long-term battery health. Occasional fuller cycles help re-homogenize the anode.', color: 'green' },
];
