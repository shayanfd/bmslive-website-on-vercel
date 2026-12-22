export type QuestionCategory = 'soc_soh' | 'thermal' | 'charging' | 'safety' | 'pack_design';
export type QuestionType = 'multiple_choice' | 'numerical' | 'multi_select';

export interface QuestionOption {
  id: string;   // 'a' | 'b' | 'c' | 'd' | 'e' | 'f'
  label: string;
  isCorrect: boolean;
}

export interface ChallengeQuestion {
  id: string;
  number: number;
  category: QuestionCategory;
  type: QuestionType;
  difficulty: 'easy' | 'medium' | 'hard';
  questionText: string;
  contextNote?: string;
  options?: QuestionOption[];
  numericalAnswer?: {
    correctMin: number;
    correctMax: number;
    unit: string;
    placeholder: string;
    hint?: string;
  };
  pointsMax: number;
  explanation: string;
  courseModuleNumber: number;
  courseModuleName: string;
  skillTags: string[];
}

export const CHALLENGE_QUESTIONS: ChallengeQuestion[] = [
  {
    id: 'q1',
    number: 1,
    category: 'soc_soh',
    type: 'multiple_choice',
    difficulty: 'easy',
    questionText: 'You measure a single Li-ion cell at rest with no current flowing for 45 minutes. The voltage reads 3.84V. The cell uses NMC chemistry. What is the approximate State of Charge?',
    options: [
      { id: 'a', label: '25%', isCorrect: false },
      { id: 'b', label: '50%', isCorrect: false },
      { id: 'c', label: '65%', isCorrect: true },
      { id: 'd', label: '90%', isCorrect: false },
    ],
    pointsMax: 10,
    explanation: 'Open-circuit voltage maps deterministically to SOC for a given chemistry. For NMC at 3.84V (45-minute rest to allow polarization to settle), the OCV-SOC curve places this at approximately 65% SOC. At 25°C reference, 3.72V ≈ 50%, 3.89V ≈ 70% — interpolating gives ~65% at 3.84V. The BMS Calculator\'s SOC-Voltage tab walks through this lookup step by step.',
    courseModuleNumber: 3,
    courseModuleName: 'SOC & SOH Estimation Algorithms',
    skillTags: ['ocv_curve', 'temperature_compensation'],
  },
  {
    id: 'q2',
    number: 2,
    category: 'soc_soh',
    type: 'numerical',
    difficulty: 'medium',
    questionText: 'A BMS uses Coulomb Counting with a current sensor that has 1% measurement error. The pack has 75 Ah usable capacity. The car drives for 8 hours continuously at an average discharge of 60A. How many percentage points of SOC error has accumulated by the end of the trip?',
    numericalAnswer: {
      correctMin: 5.5,
      correctMax: 7.0,
      unit: '%',
      placeholder: 'e.g. 6.4',
      hint: 'Hint: error = (sensor_error × current × time) / capacity',
    },
    pointsMax: 10,
    explanation: 'Error per second = (0.01 × 60A) / (75 Ah × 3600 s/h) × 100% = 0.000222%/s. Over 8 hours (28,800 s): 0.000222 × 28,800 = 6.4% cumulative SOC drift. This is exactly why every BMS must reset Coulomb Counting using OCV readings during parking. The BMS Calculator\'s Coulomb Counting tab shows this error accumulation graph.',
    courseModuleNumber: 3,
    courseModuleName: 'SOC & SOH Estimation Algorithms',
    skillTags: ['coulomb_counting', 'sensor_error', 'drift_accumulation'],
  },
  {
    id: 'q3',
    number: 3,
    category: 'safety',
    type: 'multiple_choice',
    difficulty: 'medium',
    questionText: 'The BMS shows cell C12 at 95°C while neighboring cells are at 50°C. C12\'s voltage has dropped suddenly from 3.71V to 3.22V while the rest of the pack is at 3.70V. Full pack current is still flowing. What is happening, and what should the BMS do in the next 100ms?',
    contextNote: 'Scenario: Mid-drive, SOC 65%, all cells normal for 30 minutes. C12 temperature spiked in the last 5 seconds.',
    options: [
      { id: 'a', label: 'Cell imbalance — initiate passive balancing on C12', isCorrect: false },
      { id: 'b', label: 'Sensor failure — ignore and continue, flag for service', isCorrect: false },
      { id: 'c', label: 'Thermal runaway initiating — open contactors immediately and request emergency cooling', isCorrect: true },
      { id: 'd', label: 'Normal thermal gradient from high discharge — reduce current by 20%', isCorrect: false },
    ],
    pointsMax: 10,
    explanation: 'A sudden 5-second spike to 95°C with simultaneous voltage collapse is the textbook thermal runaway signature. Once a cell crosses ~80°C with rapid voltage drop, an exothermic chain reaction has begun. The BMS must open contactors (remove load) and activate maximum cooling immediately. Delays of even 2–3 seconds can mean the difference between a contained event and pack destruction. Cell imbalance and sensor failures do NOT produce localized 95°C spikes.',
    courseModuleNumber: 8,
    courseModuleName: 'BMS Safety & Fault Protection',
    skillTags: ['thermal_runaway', 'fault_detection', 'emergency_response'],
  },
  {
    id: 'q4',
    number: 4,
    category: 'thermal',
    type: 'multi_select',
    difficulty: 'medium',
    questionText: 'An EV is plugged into a DC fast charger at -15°C ambient. The pack temperature is also -15°C. The user has selected "Charge as fast as possible." Which of the following SHOULD the BMS do? (Select all that apply.)',
    options: [
      { id: 'a', label: 'Block charging entirely until the pack warms above 0°C', isCorrect: true },
      { id: 'b', label: 'Activate battery heaters using grid power if available', isCorrect: true },
      { id: 'c', label: 'Allow charging at the user-requested rate — user chose fast charge', isCorrect: false },
      { id: 'd', label: 'Reduce maximum charge rate even after warming (below room-temperature rates)', isCorrect: true },
      { id: 'e', label: 'Disable the fast-charge option permanently after this event', isCorrect: false },
      { id: 'f', label: 'Display "preconditioning" status to the driver', isCorrect: true },
    ],
    pointsMax: 10,
    explanation: 'Charging Li-ion below 0°C causes metallic lithium to plate on the anode surface — permanently reducing capacity and creating internal short-circuit risk. The BMS must: (1) block charging, (2) use grid power to run heaters, (3) communicate status to driver, and (4) even after warming, still derate charge rate until optimal temperature is reached. User preference cannot override safety — the BMS has absolute authority over charging current.',
    courseModuleNumber: 4,
    courseModuleName: 'Thermal Management Strategies',
    skillTags: ['cold_charging', 'lithium_plating', 'preconditioning', 'thermal_derating'],
  },
  {
    id: 'q5',
    number: 5,
    category: 'pack_design',
    type: 'numerical',
    difficulty: 'hard',
    questionText: 'You\'re designing a pack with NCA cells (3.6V nominal, 4.8 Ah, 30A max continuous discharge each). Target nominal pack voltage: 345.6V. Target max continuous discharge power: 70 kW. What is the minimum parallel count (p) needed to meet BOTH targets?',
    numericalAnswer: {
      correctMin: 6.5,
      correctMax: 7.5,
      unit: 'p',
      placeholder: 'e.g. 7',
      hint: 'Step 1: find s from voltage. Step 2: find required pack current for 70kW. Step 3: find p.',
    },
    pointsMax: 10,
    explanation: 'Step 1: s = V_target / V_cell = 345.6V / 3.6V = 96 series groups. Step 2: I_required = P_target / V_nominal = 70,000W / 345.6V = 202.5A. Step 3: p = ceil(I_required / I_cell_max) = ceil(202.5 / 30) = ceil(6.75) = 7 parallel. Final: 96s7p = 672 cells total. The Pack Designer calculates this instantly — it\'s a key use case for topology planning.',
    courseModuleNumber: 1,
    courseModuleName: 'Pack Architecture & Topology',
    skillTags: ['topology_math', 'series_parallel', 'power_calculation'],
  },
  {
    id: 'q6',
    number: 6,
    category: 'soc_soh',
    type: 'multiple_choice',
    difficulty: 'easy',
    questionText: 'Your BMS monitors 96 series cells. The voltage spread between the highest and lowest cell has grown from 5mV to 65mV over six months of normal use. What is the most appropriate BMS response?',
    options: [
      { id: 'a', label: 'Ignore it — 65mV is within normal range for aged cells', isCorrect: false },
      { id: 'b', label: 'Activate passive balancing to reduce spread back below 20mV', isCorrect: true },
      { id: 'c', label: 'Throw a critical fault and open contactors immediately', isCorrect: false },
      { id: 'd', label: 'Flag the cells for immediate replacement', isCorrect: false },
    ],
    pointsMax: 10,
    explanation: 'A 65mV spread indicates real cell divergence — some cells are aging faster. Passive balancing (bleeding energy from high cells through resistors) reduces the spread back to the <20mV target. This is NOT an emergency (critical faults typically trigger at >150mV), and replacement isn\'t warranted until a cell is severely degraded. The Live Simulator\'s Cell Imbalance scenario shows this balancing process in real time.',
    courseModuleNumber: 5,
    courseModuleName: 'Battery Aging & Health Modeling',
    skillTags: ['cell_imbalance', 'passive_balancing', 'threshold_logic'],
  },
  {
    id: 'q7',
    number: 7,
    category: 'charging',
    type: 'multiple_choice',
    difficulty: 'medium',
    questionText: 'During a CCS DC fast charge session (ISO 15118-2 / DIN 70121), what is the purpose of the CableCheck phase that occurs before the first charging current flows?',
    options: [
      { id: 'a', label: 'Verify the connector is mechanically locked and cannot be unplugged', isCorrect: false },
      { id: 'b', label: 'Confirm electrical isolation between the HV DC bus and chassis ground (>100 Ω/V)', isCorrect: true },
      { id: 'c', label: 'Measure cable resistance for precise voltage drop compensation', isCorrect: false },
      { id: 'd', label: 'Authorize the user\'s payment before delivering power', isCorrect: false },
    ],
    pointsMax: 10,
    explanation: 'CableCheck applies a test voltage and measures insulation resistance. The HV DC bus must be isolated from chassis ground to at least 100 Ω/V (IEC 61851 requirement). Without this check, an insulation fault could create a deadly shock hazard — the DC bus at 400–900V touching the chassis could electrocute someone touching the car during charging. The CCS Protocol Simulator shows this step (Step 15–16) in detail.',
    courseModuleNumber: 6,
    courseModuleName: 'ISO 15118 & CCS Communication',
    skillTags: ['ccs_protocol', 'isolation_check', 'safety_interlock'],
  },
  {
    id: 'q8',
    number: 8,
    category: 'soc_soh',
    type: 'multiple_choice',
    difficulty: 'hard',
    questionText: 'A cell has been in service for 3 years. Diagnostic measurements show: SOH_R (resistance-based) = 88%, SOH_C (capacity-based) = 76%. What is the most likely cause of this 12-point disagreement?',
    contextNote: 'SOH_R and SOH_C measuring different aspects of health. A 12-point gap is diagnostically significant.',
    options: [
      { id: 'a', label: 'Current sensor error causing SOH_C to read incorrectly', isCorrect: false },
      { id: 'b', label: 'Active material loss — most likely from past cold charging causing lithium plating', isCorrect: true },
      { id: 'c', label: 'Normal aging — both metrics will converge over time', isCorrect: false },
      { id: 'd', label: 'The BMS was recently recalibrated incorrectly', isCorrect: false },
    ],
    pointsMax: 10,
    explanation: 'When capacity loss (SOH_C = 76%) significantly exceeds resistance increase (SOH_R = 88%), the dominant aging mechanism is active material loss — lithium that has become permanently inactive. The most common cause is lithium plating from past cold charging: metallic lithium deposits on the anode, reducing capacity while causing relatively little ohmic resistance change. SEI growth would cause both metrics to degrade more proportionally. This is a key diagnostic pattern covered in Module 5.',
    courseModuleNumber: 5,
    courseModuleName: 'Battery Aging & Health Modeling',
    skillTags: ['soh_resistance', 'soh_capacity', 'aging_mechanisms', 'lithium_plating'],
  },
  {
    id: 'q9',
    number: 9,
    category: 'thermal',
    type: 'multi_select',
    difficulty: 'hard',
    questionText: 'You\'re designing a BMS thermal derating curve. The cell datasheet specifies: max continuous discharge = 50A up to 45°C, 25A at 60°C, 0A above 65°C. Which of the following design decisions are appropriate? (Select all that apply.)',
    options: [
      { id: 'a', label: 'Linear interpolation: full current 0–45°C, linearly decreasing to 25A at 60°C, zero above 65°C', isCorrect: true },
      { id: 'b', label: 'Step function: full current 0–59.9°C, then sudden drop to 0A at 60°C', isCorrect: false },
      { id: 'c', label: 'Apply a 5°C safety margin: begin derating at 40°C instead of 45°C', isCorrect: true },
      { id: 'd', label: 'Add 2°C hysteresis to prevent oscillation near threshold temperatures', isCorrect: true },
      { id: 'e', label: 'Allow brief current spikes 20% above datasheet limits if temperature is below 40°C', isCorrect: false },
    ],
    pointsMax: 10,
    explanation: 'Good thermal derating design: (1) Use smooth curves, not step functions — abrupt power changes cause drivability issues. (2) Apply safety margins below datasheet limits to account for measurement error and cell-to-cell variation. (3) Add hysteresis to prevent the BMS from rapidly oscillating between derating states (e.g., 40°C on, 38°C off). Step functions and exceeding datasheet limits are both incorrect. The simulator\'s aggressive driving scenario shows thermal derating in action.',
    courseModuleNumber: 4,
    courseModuleName: 'Thermal Management Strategies',
    skillTags: ['thermal_derating', 'hysteresis', 'safety_margin', 'curve_design'],
  },
  {
    id: 'q10',
    number: 10,
    category: 'pack_design',
    type: 'multiple_choice',
    difficulty: 'hard',
    questionText: 'You\'re designing a BMS for a commercial city bus: 300 kWh pack, daily DC fast charging, 10-year minimum service life. The weight budget is generous. Which chemistry and topology approach is MOST appropriate?',
    options: [
      { id: 'a', label: 'NMC at 96s100p — highest energy density, fits weight budget', isCorrect: false },
      { id: 'b', label: 'LFP at 192s60p — long cycle life, thermal stability, weight tradeoff acceptable', isCorrect: true },
      { id: 'c', label: 'NCA at 96s130p — premium chemistry for a high-visibility application', isCorrect: false },
      { id: 'd', label: 'LTO at 80s120p — the longest cycle life, so best for 10-year life', isCorrect: false },
    ],
    pointsMax: 10,
    explanation: 'For a commercial bus: cycle life (3,000–4,000 cycles daily fast charging) and thermal stability trump energy density (weight budget is generous). LFP provides 3,000+ cycles vs NMC/NCA\'s ~1,500, is safer at elevated temperatures (no thermal runaway at normal conditions), and handles daily DC fast charging better. LTO has even longer cycle life but its cost (~4× more per kWh) makes it prohibitive at 300 kWh scale. This is exactly the BYD K9 / Yutong E12 approach — both use LFP. Module 1 and Module 2 cover chemistry selection for each use case.',
    courseModuleNumber: 2,
    courseModuleName: 'Cell Selection & Chemistry',
    skillTags: ['chemistry_selection', 'use_case_matching', 'cycle_life', 'cost_analysis'],
  },
];
