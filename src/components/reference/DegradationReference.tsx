import React, { useState } from 'react';

// ── Types ─────────────────────────────────────────────────────────────────────
interface Mechanism {
  id: string;
  label: string;
  tagline: string;
  sections: { heading: string; items: (string | { label: string; sub: string[] })[] }[];
  source?: string;
  chems?: { nmc: string; lfp: string; nca: string };
}

interface Category {
  id: string;
  letter: string;
  title: string;
  color: string;
  bg: string;
  mechanisms: Mechanism[];
}

// ── Data ──────────────────────────────────────────────────────────────────────
const CATEGORIES: Category[] = [
  {
    id: 'A', letter: 'A', title: 'Electrochemical Degradation',
    color: '#38BDF8', bg: 'rgba(56,189,248,0.08)',
    mechanisms: [
      {
        id: 'A1', label: 'SEI Growth', tagline: 'Solid Electrolyte Interphase — forms on day 1, unavoidable',
        sections: [
          {
            heading: 'What It Is',
            items: [
              'A passivation layer that forms naturally on the anode surface when graphite reacts with the electrolyte. Starts forming on day 1. Unavoidable — but rate varies enormously based on conditions.',
            ],
          },
          {
            heading: 'What Causes It to Accelerate',
            items: [
              'High temperature storage (>35°C)',
              'High SOC storage (>80% for extended periods)',
              'Fast charging (high current = high local heat at anode surface)',
              'Each charge/discharge cycle adds a thin new layer',
              'Calendar aging (even without cycling — just sitting at high SOC + heat)',
            ],
          },
          {
            heading: 'What It Damages',
            items: [
              'Consumes lithium ions permanently (Loss of Lithium Inventory — LLI)',
              'Increases internal resistance (thicker SEI = harder for ions to pass)',
              'Reduces capacity over time',
              'At high temp: unstable organic SEI converts to denser inorganic SEI → higher impedance, harder to reverse',
            ],
          },
          {
            heading: 'What BMS Sees',
            items: [
              'Rising internal resistance (impedance)',
              'Capacity fade (SOH slowly declining)',
              'Longer charge times at same current',
              'Reduced regen braking effectiveness',
            ],
          },
          {
            heading: 'Simulation Behaviour',
            items: [
              'Slow, continuous process',
              'Logarithmic / square-root relationship with time',
              'Doubles rate roughly every 10°C above 25°C (Arrhenius law)',
              'Accelerates significantly above 40°C storage temp',
            ],
          },
        ],
        chems: { nmc: 'Moderate SEI growth, accelerates quickly with heat', lfp: 'Slower SEI growth, more thermally stable', nca: 'Fastest SEI growth of the three, most temperature sensitive' },
        source: 'MDPI Batteries 2024 / Nature Communications 2025 / ACS Energy Letters 2024',
      },
      {
        id: 'A2', label: 'Lithium Plating', tagline: 'Metallic lithium deposits on anode — dendrite formation, internal short risk',
        sections: [
          {
            heading: 'What It Is',
            items: [
              'When lithium ions cannot intercalate into the graphite anode fast enough, they deposit as metallic lithium on the anode surface instead. One of the most dangerous degradation mechanisms.',
            ],
          },
          {
            heading: 'What Causes It',
            items: [
              'Fast charging (high C-rate — above 1C at risk; above 3C severe)',
              'Charging at low temperature (<10°C — ions move slowly)',
              'Charging to 100% SOC (anode already saturated)',
              'Combination of all three = maximum risk',
            ],
          },
          {
            heading: 'C-rate Stages (ACS Energy Letters 2024)',
            items: [
              '1C–2C: No plating — safe intercalation',
              '3C: Lithium nucleation begins — early plating',
              '4C–6C: Dendrite growth — dangerous',
              'At low temperature (0°C), plating can occur even at 0.5C',
            ],
          },
          {
            heading: 'What It Damages',
            items: [
              'Plated lithium becomes "dead lithium" — permanently lost capacity',
              'Dendrites grow through the separator → internal short circuit risk',
              'Each plating event accelerates SEI growth (plated Li reacts with electrolyte)',
              'Dendrite short circuit → thermal runaway',
            ],
          },
          {
            heading: 'What BMS Sees',
            items: [
              'Sudden capacity drop after fast charge session',
              'Voltage anomaly during rest after charging (voltage relaxation signature)',
              'Rising impedance',
              'In severe cases: cell voltage drop to 0V (internal short)',
            ],
          },
          {
            heading: 'Simulation Behaviour',
            items: [
              'Step-change event (not linear)',
              'Worst at low temperature + high C-rate simultaneously',
              'Some lithium may "strip" back on discharge — partially recoverable',
              'Dead lithium from dendrites is permanent',
            ],
          },
        ],
        chems: { nmc: 'High risk — graphite anode', lfp: 'Same anode chemistry — same plating risk', nca: 'High risk — graphite anode' },
        source: 'ACS Energy Letters 2024 (DOI: 10.1021/acsenergylett.4c02898) / ACS Omega 2024',
      },
      {
        id: 'A3', label: 'LAM — Anode', tagline: 'Loss of Active Material — graphite particles disconnect from current collector',
        sections: [
          {
            heading: 'What It Is',
            items: [
              'Physical disconnection of graphite particles from the anode current collector. Active material that cannot exchange electrons becomes permanently lost.',
            ],
          },
          {
            heading: 'What Causes It',
            items: [
              'Volume expansion/contraction of graphite during cycling (graphite expands ~10% on lithiation)',
              'High depth of discharge (deep cycles = more volume change)',
              'Mechanical stress from repeated expansion/contraction',
              'SEI cracks → fresh surface exposed → more SEI → more stress',
            ],
          },
          {
            heading: 'What It Damages',
            items: [
              'Reduced electrode surface area',
              'Capacity fade',
              'Higher current density on remaining active material (accelerates all other degradation mechanisms)',
            ],
          },
          {
            heading: 'What BMS Sees',
            items: [
              'Gradual capacity fade',
              'Differential voltage analysis (DVA) signature change',
              'Higher impedance per unit capacity',
            ],
          },
        ],
        source: 'Nature Communications 2025 — degradation mode analysis',
      },
      {
        id: 'A4', label: 'Cathode Degradation', tagline: 'LAM-cathode — structural damage to cathode particles, phase transformation',
        sections: [
          {
            heading: 'What It Is',
            items: [
              'Structural damage to the cathode material itself. Different for each chemistry — NMC is most vulnerable.',
            ],
          },
          {
            heading: 'NMC Mechanisms',
            items: [
              'Particle cracking — cathode particles crack under volume stress',
              'Surface reconstruction — disordered rock salt layer → increases impedance',
              'Transition metal dissolution — Mn, Ni dissolve into electrolyte → poison anode, deposit on separator',
              'Phase transformation — layered → spinel → rock salt structure → permanent capacity loss',
              'Nickel-rich NMC811 most susceptible — higher energy, faster degradation',
            ],
          },
          {
            heading: 'NCA Mechanisms',
            items: [
              'Similar particle cracking to NMC',
              'Surface layer formation at high SOC',
              'More thermally stable than NMC but similar cycling vulnerability',
            ],
          },
          {
            heading: 'LFP — Why It\'s Different',
            items: [
              'Most structurally stable cathode — very low particle cracking risk',
              'Fe dissolution possible at high temperature but minimal at normal use',
              'Calendar aging slower than NMC/NCA',
              'Cycle life significantly longer: 3,000–5,000+ cycles vs 1,000–2,000 for NMC',
            ],
          },
          {
            heading: 'What BMS Sees (all cathode degradation)',
            items: [
              'Capacity fade',
              'Impedance rise',
              'Reduced peak power capability',
              'Voltage curve shape change (detectable via ICA/DVA)',
            ],
          },
        ],
        source: 'Journal of Mechanical Science and Technology 2024 / PMC Batteries 2021 / MDPI Batteries 2024',
      },
      {
        id: 'A5', label: 'Electrolyte Decomposition', tagline: 'Solvent breakdown, HF production, gas generation, dry-out cliff',
        sections: [
          {
            heading: 'What It Is',
            items: [
              'The liquid electrolyte (typically LiPF6 in organic solvent) breaks down chemically. Can happen at both anode and cathode.',
            ],
          },
          {
            heading: 'What Causes It',
            items: [
              'High voltage operation (above 4.2V/cell for most NMC)',
              'High temperature (>60°C significant; >80°C severe)',
              'Low temperature + high current',
              'Oxidation at cathode surface (especially high-voltage NMC)',
              'Reduction at anode surface (SEI formation consumes electrolyte)',
            ],
          },
          {
            heading: 'Consequences',
            items: [
              'Solvent loss → electrolyte dries out → "dry-out" failure',
              'Gas production (CO₂, H₂, etc.) → cell swelling (pouch cells)',
              'LiPF6 hydrolysis with trace water → HF production → HF attacks cathode → transition metal dissolution → accelerated degradation',
              'Electrolyte dry-out = sudden capacity cliff',
            ],
          },
          {
            heading: 'What BMS Sees',
            items: [
              'Cell swelling (pressure sensor if equipped)',
              'Rapid impedance rise',
              'Sudden capacity cliff (late-stage)',
              'Voltage instability',
            ],
          },
          {
            heading: 'Simulation Note',
            items: [
              'Long-term, low-visibility until sudden end-of-life cliff',
              'Accelerated by high temperature + high voltage simultaneously',
            ],
          },
        ],
        source: 'Imperial College London / Faraday Institution 2024 (arxiv 2512.15440) / ScienceDirect 2025',
      },
      {
        id: 'A6', label: 'Calendar Aging', tagline: 'Degradation from time alone — dominant when EV is parked (>90% of the time)',
        sections: [
          {
            heading: 'What It Is',
            items: [
              'Degradation that occurs simply from time — not from cycling. Dominant mechanism when EV is parked. EVs are parked >90% of the time.',
            ],
          },
          {
            heading: 'Key Finding (ScienceDirect 2024)',
            items: [
              'In many EV applications, calendar aging is the PRIMARY degradation contributor because cycle depths are relatively low but idle time is very high.',
            ],
          },
          {
            heading: 'What Causes It',
            items: [
              'High SOC storage (above 80%) + time',
              'High temperature storage',
              'These two factors interact: high SOC + high temp = maximum calendar aging',
            ],
          },
          {
            heading: 'Optimal Storage Conditions',
            items: [
              'SOC: 20–50%',
              'Temperature: 15–25°C',
              'Avoid: Storing at 100% SOC in hot garage/sun',
            ],
          },
          {
            heading: 'Rate',
            items: [
              'Approximately square-root-of-time relationship (√t)',
              'Doubles roughly every 10°C above 25°C',
            ],
          },
          {
            heading: 'What BMS Sees',
            items: [
              'Gradual SOH decline over months without heavy use',
              'Internal resistance rise on stored vehicle',
            ],
          },
        ],
        chems: { nmc: 'Significant — meaningful above 40°C storage', lfp: 'Slower — more storage-tolerant', nca: 'Most sensitive to high-SOC storage' },
        source: 'ScienceDirect 2024 — semi-empirical calendar aging model / MDPI Batteries 2024',
      },
    ],
  },
  {
    id: 'B', letter: 'B', title: 'Mechanical Degradation',
    color: '#FFB800', bg: 'rgba(255,184,0,0.08)',
    mechanisms: [
      {
        id: 'B1', label: 'Particle Cracking', tagline: 'Electrode particles crack under volume stress — cascades into SEI and LAM',
        sections: [
          {
            heading: 'What It Is',
            items: [
              'Individual electrode particles crack under the mechanical stress of repeated volume expansion/contraction during cycling.',
            ],
          },
          {
            heading: 'What Causes It',
            items: [
              'High depth of discharge (DOD) — more volume change per cycle',
              'High charge/discharge rate — faster volume change = more stress',
              'Low temperature — particles become more brittle',
              'Pre-existing manufacturing cracks (present before use — NMC811 study)',
            ],
          },
          {
            heading: 'Consequences',
            items: [
              'Fresh electrode surface exposed to electrolyte → triggers new SEI on crack surfaces → consumes more lithium → capacity loss',
              'Particle fragments disconnect from electrode → becomes inactive material (LAM)',
              'Cascade: cracking → more SEI → more cracking → accelerated capacity fade',
            ],
          },
          {
            heading: 'What BMS Sees',
            items: [
              'Accelerating capacity fade (not linear — gets faster over time)',
              'Impedance increase',
              'Differential voltage curve distortion',
            ],
          },
        ],
        source: 'NREL 2022 (nrel.gov/docs/fy22osti/79499.pdf) / PMC 2021 — NMC811 focused ion beam imaging',
      },
      {
        id: 'B2', label: 'External Mechanical Damage', tagline: 'Crush / penetration — separator failure → immediate internal short → thermal runaway',
        sections: [
          {
            heading: 'What It Is',
            items: [
              'Physical deformation or penetration of the cell from outside. Can cause immediate or delayed thermal runaway.',
            ],
          },
          {
            heading: 'Causes',
            items: [
              'Vehicle collision (crash)',
              'Road debris penetrating battery enclosure',
              'Nail penetration test (deliberate — safety testing per SAE J2464)',
              'Heavy crush (hydraulic test)',
              'Dropped battery module',
            ],
          },
          {
            heading: 'Mechanism (Wiley Battery Energy 2025)',
            items: [
              '1. Physical penetration tears the polymer separator',
              '2. Separator failure → anode and cathode make direct contact',
              '3. Internal short circuit → massive localised current flow',
              '4. Joule heating at short circuit point → temperature spike',
              '5. Temperature reaches SEI decomposition point (~120°C)',
              '6. Chain reaction begins → thermal runaway',
            ],
          },
          {
            heading: 'Key Finding',
            items: [
              'Higher SOC at time of penetration = higher peak temperature = higher thermal runaway severity',
            ],
          },
          {
            heading: 'Propagation',
            items: [
              'Thermal runaway in one cell propagates to adjacent cells in 3–10 seconds/module',
              '80–100°C: Nail penetration → internal short → localized heating',
              '120°C: SEI decomposition begins',
              '130–150°C: Separator melts',
              '>200°C: Electrolyte + electrode decomposition',
              '>800°C: Vented gases ignite',
            ],
          },
          {
            heading: 'What BMS Sees',
            items: [
              'Sudden voltage drop to 0V (internal short)',
              'Temperature spike (if thermistor near damage point)',
              'Isolation fault detected',
              'Pack voltage imbalance',
            ],
          },
        ],
        source: 'Wiley Battery Energy 2025 (doi.org/10.1002/bte2.20250036) / batterydesign.net Aug 2025 / bonnenbatteries.com Oct 2025',
      },
      {
        id: 'B3', label: 'Swelling', tagline: 'Gas generation inflates pouch cells — common in IONIQ 5, EV6, Leaf',
        sections: [
          {
            heading: 'What It Is',
            items: [
              'Gas generation inside the cell causes the pouch to inflate. Common in pouch-format cells used in many EVs (IONIQ 5, EV6, Leaf).',
            ],
          },
          {
            heading: 'Causes',
            items: [
              'Electrolyte decomposition producing CO₂, H₂',
              'Overcharge — oxidation reaction at cathode produces gas',
              'High temperature storage',
              'Manufacturing defect (moisture contamination → HF production → gassing)',
            ],
          },
          {
            heading: 'Consequences',
            items: [
              'Swollen pack cannot fit in enclosure → structural stress on adjacent cells',
              'Increased internal pressure → separator stress',
              'Accelerated degradation',
              'In severe cases: vent/rupture → electrolyte leakage → fire risk',
            ],
          },
          {
            heading: 'What BMS Sees',
            items: [
              'Pressure sensor (if equipped) — many modern packs include this',
              'Capacity fade',
              'Impedance change',
              'In advanced cases: isolation fault from electrolyte leak',
            ],
          },
        ],
        chems: { nmc: 'Most common — NMC pouch cells', lfp: 'Less susceptible — prismatic/cylindrical contain pressure better', nca: 'Similar to NMC pouch risk' },
      },
    ],
  },
  {
    id: 'C', letter: 'C', title: 'Thermal Degradation',
    color: '#FF3B3B', bg: 'rgba(255,59,59,0.08)',
    mechanisms: [
      {
        id: 'C1', label: 'High Temperature Damage', tagline: 'Accelerates every other mechanism simultaneously — Arrhenius effect',
        sections: [
          {
            heading: 'Temperature Thresholds',
            items: [
              '25–35°C: Normal operation. Minimal extra degradation.',
              '35–45°C: Moderate acceleration of SEI growth and calendar aging.',
              '45–60°C: Significant acceleration. NMC/NCA highly vulnerable. LFP more tolerant.',
              '60–80°C: Electrolyte decomposition begins meaningfully. Separator begins to soften.',
              '>80°C: SEI starts to break down.',
              '~120°C: SEI decomposes — exothermic reaction begins.',
              '130–150°C: Separator melts — internal short circuit.',
              '>200°C: Electrolyte + electrode materials decompose.',
              '>800°C: Thermal runaway — gas ignition.',
            ],
          },
          {
            heading: 'Real-World Triggers',
            items: [
              'Parking in direct sun (cabin can reach 70°C+ → battery absorbs heat)',
              'DC fast charging in hot ambient without active cooling',
              'Aggressive driving in hot weather',
              'Inadequate thermal management system failure',
            ],
          },
          {
            heading: 'What BMS Does',
            items: [
              'Limits charge rate when pack temperature high',
              'Activates active cooling (if equipped)',
              'In severe cases: blocks charging entirely',
            ],
          },
        ],
        chems: { nmc: 'High vulnerability above 45°C', lfp: 'Low-medium — most thermally stable chemistry', nca: 'Very high — most temperature sensitive' },
      },
      {
        id: 'C2', label: 'Low Temperature Damage', tagline: 'Cold slows ion movement — dramatically increases lithium plating risk',
        sections: [
          {
            heading: 'What Happens',
            items: [
              'Ion diffusion rate in electrolyte drops significantly below 10°C',
              'Charging at high rate → ions can\'t intercalate fast enough → lithium plating',
              'Below 0°C: even low charge rates (0.5C) risk plating',
              'Discharge capability reduced (less range in winter — normal)',
              'Cold charging is the #1 cause of accelerated degradation in cold climates',
            ],
          },
          {
            heading: 'BMS Response in Modern EVs',
            items: [
              'Battery pre-conditioning (heat pack before charging)',
              'Hyundai/Kia E-GMP: Active heating system before fast charge',
              'Limits max charge rate below temperature threshold',
            ],
          },
          {
            heading: 'Permanent Damage Mechanism',
            items: [
              'Cold + fast charge → lithium plating → dead lithium → permanent capacity loss',
              'This is irreversible — cannot be recovered with conditioning',
            ],
          },
          {
            heading: 'What BMS Logs',
            items: [
              'Charge rate limiting event (temperature threshold)',
              'Lithium plating: voltage relaxation signature post-charge (detectable by sophisticated BMS)',
            ],
          },
        ],
      },
      {
        id: 'C3', label: 'Thermal Runaway', tagline: 'Self-sustaining exothermic cascade — 4 triggers, same catastrophic sequence',
        sections: [
          {
            heading: 'What It Is',
            items: [
              'Self-sustaining, accelerating exothermic reaction inside a cell. Heat generation exceeds heat dissipation — temperature spirals upward.',
            ],
          },
          {
            heading: 'Trigger Categories',
            items: [
              '1. Electrical abuse: Overcharge, over-discharge, external short circuit',
              '2. Mechanical abuse: Crush, penetration, deformation',
              '3. Thermal abuse: External heat source, adjacent cell failure',
              '4. Internal: Dendrite short circuit, manufacturing defect',
            ],
          },
          {
            heading: 'Progression — Stage 1: Initiation',
            items: [
              'Trigger creates a hot spot',
              'Local temperature rises to 80–100°C',
              'BMS detects temperature anomaly',
            ],
          },
          {
            heading: 'Progression — Stage 2: Self-Heating',
            items: [
              '~120°C: SEI decomposition — exothermic → more heat',
              '~130°C: Separator softens → partial internal short',
              '~150°C: Separator melts → full internal short',
            ],
          },
          {
            heading: 'Progression — Stage 3: Thermal Runaway',
            items: [
              '>200°C: Cathode decomposition releases O₂',
              'O₂ reacts with electrolyte → explosive oxidation',
              'Temperature can reach 800°C+ in seconds',
              'Rate: 10–100°C per second at peak',
            ],
          },
          {
            heading: 'Progression — Stage 4: Propagation',
            items: [
              'Vented hot gases ignite',
              'Adjacent cells heated → their own thermal runaway',
              'Cell-to-cell propagation: 3–10 seconds per module',
              'Full pack fire: minutes',
            ],
          },
          {
            heading: 'Simulator Note',
            items: [
              'Should be shown as a multi-stage animation, not instant',
              'Thermal runaway itself is seconds-to-minutes, not hours',
            ],
          },
        ],
        source: 'fireblanket.com Jan 2026 / bonnenbatteries.com Oct 2025 / batterydesign.net Aug 2025 / Wiley Battery Energy 2025',
      },
    ],
  },
  {
    id: 'D', letter: 'D', title: 'Electrical Abuse',
    color: '#00FF88', bg: 'rgba(0,255,136,0.08)',
    mechanisms: [
      {
        id: 'D1', label: 'Overcharge', tagline: 'Charging beyond maximum voltage — gas, cathode breakdown, thermal runaway risk',
        sections: [
          {
            heading: 'Voltage Limits',
            items: [
              'NMC/NCA: Max 4.2V/cell (some high-voltage: 4.35V)',
              'LFP: Max 3.65V/cell',
              'Pack-level: BMS enforces these limits. Overcharge = BMS failure or bypass.',
            ],
          },
          {
            heading: 'What Happens — Slightly Over Limit (+0.1V)',
            items: [
              'Accelerated cathode oxidation → electrolyte decomposition → gas',
            ],
          },
          {
            heading: 'What Happens — Moderately Over Limit (+0.3V)',
            items: [
              'Cathode structure breakdown → irreversible capacity loss',
              'Significant gas production → swelling',
              'Lithium metal deposition on anode',
            ],
          },
          {
            heading: 'What Happens — Severely Over Limit (+0.5V+)',
            items: [
              'Thermal runaway likely',
              'SEI breakdown → exothermic reactions',
              'Cell venting, fire',
            ],
          },
          {
            heading: 'BMS Behaviour',
            items: [
              'Normal: Terminates charge at voltage limit (CV phase)',
              'Fault: ICCU-V03, ICCU-V09 style codes logged',
              'Emergency: Disconnects contactors',
            ],
          },
        ],
      },
      {
        id: 'D2', label: 'Over-discharge', tagline: 'Below minimum voltage — copper dissolution, dendrites, irreversible damage',
        sections: [
          {
            heading: 'Voltage Limits',
            items: [
              'NMC/NCA: Min ~2.5–3.0V/cell',
              'LFP: Min ~2.5V/cell',
              'Below minimum: Copper current collector (anode) begins dissolving',
            ],
          },
          {
            heading: 'What Happens — Mild Over-discharge',
            items: [
              'Copper dissolution begins',
              'SEI breakdown on anode',
              'Capacity loss',
            ],
          },
          {
            heading: 'What Happens — Severe Over-discharge',
            items: [
              'Copper dendrites form → potential internal short on recharge',
              'Irreversible capacity loss',
              'Cell may appear "dead" (0V)',
            ],
          },
          {
            heading: 'BMS Behaviour',
            items: [
              'Cuts off discharge at minimum voltage',
              'Bottom buffer exists specifically to prevent over-discharge',
              'Deep discharge events logged permanently',
            ],
          },
          {
            heading: 'Real-World Causes',
            items: [
              'Running EV to 0% then leaving it for weeks (voltage continues dropping)',
              'BMS failure (rare)',
              'Parasitic drain on 12V while HV pack at low SOC',
            ],
          },
        ],
      },
      {
        id: 'D3', label: 'External Short Circuit', tagline: 'Low-resistance path between terminals — extreme current, heat, BMS response <1ms',
        sections: [
          {
            heading: 'What It Is',
            items: [
              'A low-resistance path forms between the positive and negative terminals outside the cell — draws maximum current instantly.',
            ],
          },
          {
            heading: 'What Happens',
            items: [
              'Current limited only by internal resistance of pack (very low)',
              'Extreme heat generation at connection point and inside cells',
              'Cells may vent or go into thermal runaway',
              'BMS detects overcurrent → disconnects contactors in milliseconds',
              'Modern BMS responds in <1ms typically',
            ],
          },
          {
            heading: 'Causes',
            items: [
              'Wiring fault',
              'Maintenance error',
              'Crash damage to HV wiring',
              'Rodent damage (common — rodents chew wiring insulation)',
            ],
          },
          {
            heading: 'What BMS Sees',
            items: [
              'Overcurrent fault (immediate)',
              'Pack voltage drop to near 0V',
              'Temperature spike',
              'Isolation fault',
            ],
          },
        ],
      },
      {
        id: 'D4', label: 'Cell Imbalance', tagline: 'Weakest cell limits the whole pack — balancing is the BMS\'s primary defence',
        sections: [
          {
            heading: 'What It Is',
            items: [
              'Individual cells in a series string reach different SOC levels, or have different capacities. The weakest cell limits the whole pack.',
            ],
          },
          {
            heading: 'Causes',
            items: [
              'Manufacturing variation (small capacity differences from new)',
              'Different degradation rates (one cell hotter → degrades faster)',
              'Different self-discharge rates',
              'BMS balancing failure',
              'One cell with physical damage or defect',
            ],
          },
          {
            heading: 'Mechanism',
            items: [
              'Series string: Pack capacity = weakest cell\'s capacity',
              'Weak cell hits minimum voltage first → BMS stops discharge → all other cells still have energy remaining — wasted',
              'On charge: Weak cell hits maximum voltage first → BMS stops charge → all others not fully charged',
            ],
          },
          {
            heading: 'What BMS Does',
            items: [
              'Passive balancing: bleed energy from high cells (waste heat)',
              'Active balancing: transfer energy from high to low cells (more efficient)',
              'Logs cell voltage spread permanently',
              'If spread exceeds threshold → fault code → service warning',
            ],
          },
          {
            heading: 'What BMS Sees',
            items: [
              'Increasing delta between max and min cell voltage',
              'SOC appears lower than expected',
              '"BMS-C01 — Cell voltage spread >15mV" type events',
              'Sudden capacity loss (weak cell dominating)',
            ],
          },
        ],
      },
    ],
  },
];

// ── Chemistry comparison table data ──────────────────────────────────────────
const CHEM_TABLE = [
  { mechanism: 'SEI Growth',        nmc: 'Moderate',      lfp: 'Slow',          nca: 'Fast' },
  { mechanism: 'Lithium Plating',   nmc: 'Yes',           lfp: 'Yes',           nca: 'Yes' },
  { mechanism: 'Particle Cracking', nmc: 'High risk',     lfp: 'Low risk',      nca: 'High risk' },
  { mechanism: 'Calendar Aging',    nmc: 'Moderate',      lfp: 'Low',           nca: 'High' },
  { mechanism: 'Thermal Stability', nmc: 'Medium',        lfp: 'High',          nca: 'Medium-low' },
  { mechanism: 'Cycle Life',        nmc: '1,000–2,000',   lfp: '3,000–5,000+', nca: '1,000–2,000' },
  { mechanism: 'Heat Sensitivity',  nmc: 'High',          lfp: 'Low-medium',    nca: 'Very high' },
  { mechanism: 'Overcharge Risk',   nmc: 'High',          lfp: 'Medium',        nca: 'High' },
  { mechanism: 'Swelling Risk',     nmc: 'Medium',        lfp: 'Low',           nca: 'Medium' },
  { mechanism: 'EOL SOH',          nmc: '70–80%',        lfp: '70–80%',        nca: '70–80%' },
];

// ── Cascades ─────────────────────────────────────────────────────────────────
const CASCADES = [
  {
    root: 'SEI Growth',
    color: '#38BDF8',
    chains: [
      'Consumes lithium → Loss of Lithium Inventory (LLI)',
      'Increases impedance → longer charge times',
      'Accelerates with temperature (Arrhenius ×2 per 10°C)',
      'Feeds particle cracking (SEI on crack surfaces)',
    ],
  },
  {
    root: 'Particle Cracking',
    color: '#FFB800',
    chains: [
      'Exposes fresh surface → triggers new SEI',
      'Feeds LAM (fragments disconnect from electrode)',
      'Accelerates as current density rises from LAM reduction',
    ],
  },
  {
    root: 'Lithium Plating',
    color: '#FF3B3B',
    chains: [
      'Dead lithium = permanent LLI',
      'Dendrites → internal short → thermal runaway',
      'Plated Li reacts with electrolyte → more SEI growth',
    ],
  },
  {
    root: 'Electrolyte Decomposition',
    color: '#A78BFA',
    chains: [
      'Solvent loss → dry-out → sudden capacity cliff',
      'HF production → cathode attack → transition metal dissolution',
      'Gassing → swelling → pressure → separator stress',
    ],
  },
  {
    root: 'Thermal Runaway',
    color: '#FF3B3B',
    chains: [
      'Triggered by: overcharge / mechanical / dendrite short / external heat',
      'Propagates cell-to-cell in 3–10 seconds per module',
      'Irreversible — total loss',
    ],
  },
];

// ── References ────────────────────────────────────────────────────────────────
const REFS = [
  { n: 1, cite: 'ACS Energy Letters 2024', title: '"Quantitative Analysis of Lithium Plating, SEI Growth, and Electrolyte Decomposition in Fast Charging"', doi: '10.1021/acsenergylett.4c02898' },
  { n: 2, cite: 'MDPI Batteries 2024', title: '"Exploring Lithium-Ion Battery Degradation: Critical Factors, Impacts, Data-Driven Degradation Estimation"', doi: '10.3390/batteries10070220' },
  { n: 3, cite: 'Nature Communications 2025', title: '"The importance of degradation mode analysis in parameterising lifetime prediction models"', doi: '10.1038/s41467-025-57968-3' },
  { n: 4, cite: 'Journal of Mechanical Science and Technology 2024', title: '"Predictive modeling of lithium-ion battery degradation: SEI layer growth and mechanical stress"', doi: '10.1007/s12206-024-1031-y' },
  { n: 5, cite: 'NREL 2022', title: '"Lithium-Ion Battery Life Model with Electrode Cracking"', doi: 'nrel.gov/docs/fy22osti/79499.pdf' },
  { n: 6, cite: 'arxiv 2024 (Imperial College / Faraday Institution)', title: '"Lithium-ion battery degradation: reservoirs to design for lifetime"', doi: 'arxiv.org/pdf/2512.15440' },
  { n: 7, cite: 'ScienceDirect 2024', title: '"Semi-empirical model of calendar ageing of lithium-ion batteries"', doi: '10.1016/j.est.2023.109909' },
  { n: 8, cite: 'Wiley Battery Energy 2025', title: '"Puncture-Induced Thermal Runaway in Lithium-Ion Batteries"', doi: '10.1002/bte2.20250036' },
  { n: 9, cite: 'batterydesign.net', title: '"Thermal Runaway" and "Triggers of Thermal Runaway"', doi: 'Updated August 2025' },
  { n: 10, cite: 'bonnenbatteries.com', title: '"EV Lithium Battery Thermal Runaway: Triggers and Standards"', doi: 'October 2025' },
  { n: 11, cite: 'ACS Omega 2024', title: '"Nondestructive Electrochemical Identification of Lithium Plating in Automotive Batteries"', doi: '10.1021/acsomega.4c10805' },
  { n: 12, cite: 'MDPI Batteries 2024', title: '"Review of Cell Level Battery Aging Models: Electric Vehicles"', doi: '10.3390/batteries10110374' },
];

// ── Shared components ─────────────────────────────────────────────────────────
const TAG: React.FC<{ text: string; color: string }> = ({ text, color }) => (
  <span style={{
    display: 'inline-block', padding: '2px 8px', borderRadius: 99, fontSize: 10,
    fontFamily: 'JetBrains Mono', fontWeight: 700, letterSpacing: '0.05em',
    background: `${color}18`, color, border: `1px solid ${color}40`,
  }}>
    {text}
  </span>
);

// cell colour logic for chem table
function chemCell(val: string): string {
  const v = val.toLowerCase();
  if (v.includes('fast') || v.includes('very high') || v.includes('high risk')) return '#FF3B3B';
  if (v.includes('moderate') || v.includes('medium') || v.includes('yes') || v.includes('high')) return '#FFB800';
  if (v.includes('slow') || v.includes('low') || v.includes('no')) return '#00FF88';
  return '#6B8FAB';
}

// ── Mechanism card ────────────────────────────────────────────────────────────
const MechCard: React.FC<{ mech: Mechanism; catColor: string; catBg: string }> = ({ mech, catColor, catBg }) => {
  const [open, setOpen] = useState(false);

  return (
    <div style={{
      borderRadius: 12, border: `1px solid ${open ? catColor + '50' : '#1E3A5F'}`,
      background: open ? catBg : 'var(--bg-panel)',
      transition: 'border-color 0.2s, background 0.2s',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%', display: 'flex', alignItems: 'flex-start', gap: 14,
          padding: '14px 18px', background: 'transparent', border: 'none',
          cursor: 'pointer', textAlign: 'left',
        }}
      >
        <div style={{
          flexShrink: 0, width: 36, height: 36, borderRadius: 8, display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          background: `${catColor}18`, border: `1px solid ${catColor}40`,
        }}>
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 11, fontWeight: 700, color: catColor }}>
            {mech.id}
          </span>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'Space Grotesk', fontSize: 15, fontWeight: 700, color: '#E8F4FF', marginBottom: 3 }}>
            {mech.label}
          </div>
          <div style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#6B8FAB', lineHeight: 1.4 }}>
            {mech.tagline}
          </div>
        </div>

        <div style={{
          flexShrink: 0, width: 24, height: 24, borderRadius: 6, display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          background: '#0C1120', border: '1px solid #1A2740',
          transition: 'transform 0.2s', transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
        }}>
          <span style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: 'var(--text-muted)' }}>▼</span>
        </div>
      </button>

      {/* Expanded content */}
      {open && (
        <div style={{ padding: '0 18px 18px' }}>
          <div style={{ borderTop: `1px solid ${catColor}30`, paddingTop: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>

            {mech.sections.map((sec, si) => (
              <div key={si}>
                <div style={{
                  fontFamily: 'DM Sans', fontSize: 10, fontWeight: 700, color: catColor,
                  letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8,
                }}>
                  {sec.heading}
                </div>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {sec.items.map((item, ii) => {
                    const text = typeof item === 'string' ? item : item.label;
                    return (
                      <li key={ii} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                        <span style={{ color: catColor, fontFamily: 'JetBrains Mono', fontSize: 12, flexShrink: 0, marginTop: 1 }}>›</span>
                        <span style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#9BB5C8', lineHeight: 1.5 }}>{text}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}

            {/* Chemistry row */}
            {mech.chems && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {(['nmc', 'lfp', 'nca'] as const).map(c => (
                  <div key={c} style={{ background: '#080E1C', border: '1px solid #1A2740', borderRadius: 8, padding: '8px 10px' }}>
                    <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase' }}>
                      {c.toUpperCase()}
                    </div>
                    <div style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#9BB5C8', lineHeight: 1.4 }}>
                      {mech.chems![c]}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Source */}
            {mech.source && (
              <div style={{
                fontFamily: 'JetBrains Mono', fontSize: 11, color: 'var(--text-muted)',
                borderTop: '1px solid #0D1B2A', paddingTop: 10,
              }}>
                📎 {mech.source}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ── Overview panel ────────────────────────────────────────────────────────────
const OverviewPanel: React.FC = () => (
  <div className="flex flex-col gap-6">
    {/* Master taxonomy */}
    <div style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-dim)', borderRadius: 12, padding: '20px 22px' }}>
      <div style={{ fontFamily: 'DM Sans', fontSize: 11, fontWeight: 700, color: '#6B8FAB', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 14 }}>
        Master Taxonomy
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {CATEGORIES.map(cat => (
          <div key={cat.id} style={{ background: cat.bg, border: `1px solid ${cat.color}30`, borderRadius: 10, padding: '14px 16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: `${cat.color}20`, border: `1px solid ${cat.color}50`,
                fontFamily: 'JetBrains Mono', fontSize: 14, fontWeight: 700, color: cat.color,
              }}>
                {cat.letter}
              </div>
              <div style={{ fontFamily: 'Space Grotesk', fontSize: 13, fontWeight: 700, color: '#E8F4FF' }}>
                {cat.title}
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {cat.mechanisms.map(m => (
                <TAG key={m.id} text={m.id} color={cat.color} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Cascade map */}
    <div style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-dim)', borderRadius: 12, padding: '20px 22px' }}>
      <div style={{ fontFamily: 'DM Sans', fontSize: 11, fontWeight: 700, color: '#6B8FAB', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 14 }}>
        Degradation Cascade Map — How Mechanisms Feed Each Other
      </div>
      <div className="flex flex-col gap-4">
        {CASCADES.map((c, i) => (
          <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <div style={{
              flexShrink: 0, padding: '4px 12px', borderRadius: 99,
              background: `${c.color}18`, border: `1px solid ${c.color}40`,
              fontFamily: 'JetBrains Mono', fontSize: 12, fontWeight: 700, color: c.color,
              whiteSpace: 'nowrap',
            }}>
              {c.root}
            </div>
            <div style={{ flex: 1, display: 'flex', flexWrap: 'wrap', gap: 6, paddingTop: 4 }}>
              {c.chains.map((chain, ci) => (
                <div key={ci} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ color: c.color, fontSize: 10 }}>→</span>
                  <span style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#6B8FAB' }}>{chain}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Accuracy disclaimer */}
    <div style={{
      background: '#080E1C', border: '1px solid #FFB80030', borderRadius: 12, padding: '16px 20px',
      fontFamily: 'DM Sans', fontSize: 13, color: '#6B8FAB', lineHeight: 1.6,
    }}>
      <span style={{ color: '#FFB800', fontWeight: 700 }}>⚠ Accuracy Disclaimer: </span>
      All simulations are representative models for educational purposes. Actual degradation rates, temperatures, and timescales vary by manufacturer, chemistry, thermal management design, usage conditions, and individual cell variation. Not sourced from a specific vehicle.
      <span style={{ color: 'var(--text-muted)' }}> Sources: ACS Energy Letters, Nature Communications, MDPI Batteries, NREL, batterydesign.net.</span>
    </div>
  </div>
);

// ── Chemistry table ───────────────────────────────────────────────────────────
const ChemTable: React.FC = () => (
  <div style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-dim)', borderRadius: 12, padding: '20px 22px', overflowX: 'auto' }}>
    <div style={{ fontFamily: 'DM Sans', fontSize: 11, fontWeight: 700, color: '#6B8FAB', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 16 }}>
      Chemistry Comparison — NMC vs LFP vs NCA
    </div>
    <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'DM Sans', fontSize: 13 }}>
      <thead>
        <tr>
          {['Mechanism', 'NMC', 'LFP', 'NCA'].map(h => (
            <th key={h} style={{
              textAlign: 'left', padding: '10px 14px',
              background: '#080E1C', borderBottom: '1px solid #1A2740',
              fontFamily: 'JetBrains Mono', fontSize: 11, color: 'var(--text-muted)',
              letterSpacing: '0.05em', textTransform: 'uppercase',
            }}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {CHEM_TABLE.map((row, i) => (
          <tr key={i} style={{ borderBottom: '1px solid #0D1B2A' }}>
            <td style={{ padding: '10px 14px', color: '#9BB5C8', fontWeight: 600 }}>{row.mechanism}</td>
            {(['nmc', 'lfp', 'nca'] as const).map(c => (
              <td key={c} style={{ padding: '10px 14px', color: chemCell(row[c]), fontWeight: 500 }}>
                {row[c]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// ── References panel ─────────────────────────────────────────────────────────
const RefsPanel: React.FC = () => (
  <div style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-dim)', borderRadius: 12, padding: '20px 22px' }}>
    <div style={{ fontFamily: 'DM Sans', fontSize: 11, fontWeight: 700, color: '#6B8FAB', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 16 }}>
      References — Peer-Reviewed Sources
    </div>
    <div className="flex flex-col" style={{ gap: 10 }}>
      {REFS.map(r => (
        <div key={r.n} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', padding: '10px 14px', background: '#080E1C', borderRadius: 8, border: '1px solid #0D1B2A' }}>
          <div style={{
            flexShrink: 0, width: 26, height: 26, borderRadius: 6, display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            background: '#0C1120', border: '1px solid #1A2740',
            fontFamily: 'JetBrains Mono', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)',
          }}>
            {r.n}
          </div>
          <div>
            <div style={{ fontFamily: 'Space Grotesk', fontSize: 13, fontWeight: 600, color: '#9BB5C8', marginBottom: 3 }}>
              {r.cite}
            </div>
            <div style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#6B8FAB', marginBottom: 4, fontStyle: 'italic' }}>
              {r.title}
            </div>
            <div style={{ fontFamily: 'JetBrains Mono', fontSize: 11, color: 'var(--text-muted)' }}>
              {r.doi}
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ── Main component ────────────────────────────────────────────────────────────
type Tab = 'overview' | 'A' | 'B' | 'C' | 'D' | 'table' | 'refs';

export const DegradationReference: React.FC = () => {
  const [tab, setTab] = useState<Tab>('overview');

  const TABS: { id: Tab; label: string; color?: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'A', label: 'A — Electrochemical', color: '#38BDF8' },
    { id: 'B', label: 'B — Mechanical', color: '#FFB800' },
    { id: 'C', label: 'C — Thermal', color: '#FF3B3B' },
    { id: 'D', label: 'D — Electrical', color: '#00FF88' },
    { id: 'table', label: 'Chem Comparison' },
    { id: 'refs', label: 'References' },
  ];

  const activeCategory = CATEGORIES.find(c => c.id === tab);

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-6 flex flex-col gap-4">

      {/* Header */}
      <div style={{ background: 'var(--bg-panel)', border: '1px solid var(--border-dim)', borderRadius: 14, padding: '18px 22px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontFamily: 'Space Grotesk', fontSize: 21, fontWeight: 700, color: '#E8F4FF', marginBottom: 4 }}>
              Battery Damage &amp; Degradation — Complete Reference
            </div>
            <div style={{ fontFamily: 'DM Sans', fontSize: 13, color: '#6B8FAB' }}>
              14 degradation mechanisms across 4 root categories · Peer-reviewed sources · May 2026
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {CATEGORIES.map(cat => (
              <div key={cat.id} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: cat.color, display: 'inline-block', flexShrink: 0 }} />
                <span style={{ fontFamily: 'DM Sans', fontSize: 11, color: 'var(--text-muted)' }}>{cat.title.split(' ')[0]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
        {TABS.map(t => {
          const isActive = tab === t.id;
          const col = t.color ?? '#6B8FAB';
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                padding: '7px 14px', borderRadius: 8, cursor: 'pointer', border: 'none',
                fontFamily: 'DM Sans', fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap',
                background: isActive ? (t.color ? `${t.color}18` : 'rgba(0,255,136,0.12)') : 'var(--bg-panel)',
                color: isActive ? (t.color ?? '#00FF88') : 'var(--text-muted)',
                boxShadow: isActive ? `inset 0 0 0 1px ${col}50` : `inset 0 0 0 1px #1E3A5F`,
                transition: 'all 0.15s',
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {tab === 'overview' && <OverviewPanel />}

      {activeCategory && (
        <div className="flex flex-col gap-3">
          {/* Category header */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px',
            background: activeCategory.bg, border: `1px solid ${activeCategory.color}30`, borderRadius: 12,
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: `${activeCategory.color}20`, border: `1px solid ${activeCategory.color}50`,
              fontFamily: 'JetBrains Mono', fontSize: 16, fontWeight: 700, color: activeCategory.color,
            }}>
              {activeCategory.letter}
            </div>
            <div>
              <div style={{ fontFamily: 'Space Grotesk', fontSize: 17, fontWeight: 700, color: '#E8F4FF' }}>
                {activeCategory.title}
              </div>
              <div style={{ fontFamily: 'DM Sans', fontSize: 12, color: '#6B8FAB', marginTop: 2 }}>
                {activeCategory.mechanisms.length} mechanisms · click any card to expand
              </div>
            </div>
          </div>

          {/* Mechanism cards */}
          {activeCategory.mechanisms.map(mech => (
            <MechCard
              key={mech.id}
              mech={mech}
              catColor={activeCategory.color}
              catBg={activeCategory.bg}
            />
          ))}
        </div>
      )}

      {tab === 'table' && <ChemTable />}
      {tab === 'refs' && <RefsPanel />}
    </div>
  );
};
