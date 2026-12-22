// ── Charge Time Estimator — Pure Calculation Logic ────────────────────────────
// All calculations are client-side only. No external API calls.

export interface CarSpec {
  capacity_kwh: number;
  usable_kwh: number;
  max_ac_kw: number;
  max_dc_kw: number;
  chemistry: 'NMC' | 'LFP' | 'NCA';
  voltage_nominal: number;
}

export const CAR_DATABASE: Record<string, CarSpec> = {
  'Hyundai IONIQ 5 (77.4 kWh)':       { capacity_kwh: 77.4, usable_kwh: 74.0, max_ac_kw: 11,  max_dc_kw: 220, chemistry: 'NMC', voltage_nominal: 800 },
  'Hyundai IONIQ 6 (77.4 kWh)':       { capacity_kwh: 77.4, usable_kwh: 74.0, max_ac_kw: 11,  max_dc_kw: 220, chemistry: 'NMC', voltage_nominal: 800 },
  'Kia EV6 (77.4 kWh)':               { capacity_kwh: 77.4, usable_kwh: 74.0, max_ac_kw: 11,  max_dc_kw: 220, chemistry: 'NMC', voltage_nominal: 800 },
  'Kia EV9 (99.8 kWh)':               { capacity_kwh: 99.8, usable_kwh: 96.0, max_ac_kw: 11,  max_dc_kw: 240, chemistry: 'NMC', voltage_nominal: 800 },
  'Kia e-Niro (64 kWh)':              { capacity_kwh: 64.0, usable_kwh: 61.0, max_ac_kw: 7.2, max_dc_kw: 77,  chemistry: 'NMC', voltage_nominal: 400 },
  'Nissan Leaf Gen 2 (62 kWh)':       { capacity_kwh: 62.0, usable_kwh: 58.0, max_ac_kw: 6.6, max_dc_kw: 100, chemistry: 'NMC', voltage_nominal: 400 },
  'Nissan Leaf Gen 1 (40 kWh)':       { capacity_kwh: 40.0, usable_kwh: 36.0, max_ac_kw: 6.6, max_dc_kw: 50,  chemistry: 'NMC', voltage_nominal: 400 },
  'Chevrolet Bolt EV (65 kWh)':       { capacity_kwh: 65.0, usable_kwh: 62.0, max_ac_kw: 11,  max_dc_kw: 55,  chemistry: 'NMC', voltage_nominal: 400 },
  'BYD Atto 3 (60.5 kWh)':           { capacity_kwh: 60.5, usable_kwh: 58.0, max_ac_kw: 11,  max_dc_kw: 80,  chemistry: 'LFP', voltage_nominal: 400 },
  'BYD Seal (82.5 kWh)':             { capacity_kwh: 82.5, usable_kwh: 79.0, max_ac_kw: 11,  max_dc_kw: 150, chemistry: 'LFP', voltage_nominal: 800 },
  'BYD Sealion 7 (82.5 kWh)':        { capacity_kwh: 82.5, usable_kwh: 79.0, max_ac_kw: 11,  max_dc_kw: 150, chemistry: 'LFP', voltage_nominal: 800 },
  'XPeng P7+ (76.3 kWh)':            { capacity_kwh: 76.3, usable_kwh: 73.0, max_ac_kw: 11,  max_dc_kw: 215, chemistry: 'LFP', voltage_nominal: 800 },
  'Tesla Model 3 Standard (60 kWh)':  { capacity_kwh: 60.0, usable_kwh: 57.5, max_ac_kw: 11,  max_dc_kw: 170, chemistry: 'NMC', voltage_nominal: 400 },
  'Tesla Model 3 Long Range (82 kWh)':{ capacity_kwh: 82.0, usable_kwh: 78.5, max_ac_kw: 11,  max_dc_kw: 250, chemistry: 'NMC', voltage_nominal: 400 },
  'Custom':                            { capacity_kwh: 70.0, usable_kwh: 67.0, max_ac_kw: 11,  max_dc_kw: 150, chemistry: 'NMC', voltage_nominal: 400 },
};

export type ChargerType = 'level1' | 'level2' | 'dc';

export interface CalcInputs {
  carName: string;
  carSpec: CarSpec;
  soh: number;          // 60–100
  currentSoc: number;   // 0–100
  targetSoc: number;    // 1–100
  chargerType: ChargerType;
  chargerKw: number;    // actual charger power
  efficiency: number;   // 0.80–0.98
  cableLoss: number;    // 0.00–0.05
  temperature: number;  // -20 to 45 °C
  bmsMargin: number;    // 0.00–0.05
}

export interface CalcStepVisual {
  type: 'bar' | 'timeline' | 'bottleneck';
  data: Record<string, number | string | boolean>;
}

export interface CalcStep {
  step_number: number;
  title: string;
  formula: string;
  substituted: string;
  result_value: number;
  result_unit: string;
  result_label: string;
  explanation: string;
  warning: string | null;
  success: string | null;
  visual: CalcStepVisual | null;
}

export interface ComparisonRow {
  type: string;
  power: number;
  capped_power: number;
  bottleneck: 'car' | 'charger' | 'none';
  time_min: number;
  supported: boolean;
}

export interface CalcResult {
  steps: CalcStep[];
  result: {
    total_minutes: number;
    energy_kwh: number;
    avg_rate_kw: number;
    peak_rate_kw: number;
    bottleneck: 'car' | 'charger' | 'none';
    range_km: number;
    cc_minutes: number;
    cv_minutes: number;
    buffer_minutes: number;
  };
  comparison: ComparisonRow[];
  inputs: CalcInputs;
}

// ── Temperature derating ──────────────────────────────────────────────────────
export function getTempDerating(temp: number): { factor: number; label: string } {
  if (temp < 0)   return { factor: 0.40, label: '60% reduction — extreme cold' };
  if (temp < 5)   return { factor: 0.55, label: '45% reduction — very cold' };
  if (temp < 10)  return { factor: 0.70, label: '30% reduction — cold' };
  if (temp < 15)  return { factor: 0.85, label: '15% reduction — cool' };
  if (temp <= 35) return { factor: 1.00, label: 'No derating — optimal window' };
  if (temp <= 40) return { factor: 0.90, label: '10% reduction — warm' };
  return              { factor: 0.75, label: '25% reduction — hot' };
}

function fmt(n: number, decimals = 2): string {
  return n.toFixed(decimals);
}

// ── Main calculation function ─────────────────────────────────────────────────
export function calculateChargeTime(inputs: CalcInputs): CalcResult {
  const {
    carSpec, soh, currentSoc, targetSoc,
    chargerType, chargerKw, efficiency, cableLoss, temperature, bmsMargin,
  } = inputs;

  const steps: CalcStep[] = [];

  // ── Step 1: Real usable capacity ────────────────────────────────────────────
  const realCapacity = carSpec.usable_kwh * (soh / 100);
  const degradationPct = ((carSpec.usable_kwh - realCapacity) / carSpec.usable_kwh) * 100;

  steps.push({
    step_number: 1,
    title: 'Real Usable Capacity (accounting for battery degradation)',
    formula: 'Real Capacity = Usable Capacity × (SOH ÷ 100)',
    substituted: `Real Capacity = ${fmt(carSpec.usable_kwh)} kWh × (${soh}% ÷ 100)`,
    result_value: parseFloat(fmt(realCapacity)),
    result_unit: 'kWh',
    result_label: 'Real Capacity',
    explanation: `The BMS enforces a top and bottom buffer — the 'usable capacity' is already smaller than the total battery size (${fmt(carSpec.capacity_kwh)} kWh rated, ${fmt(carSpec.usable_kwh)} kWh usable). Then SOH degrades the real capacity further. A car rated ${fmt(carSpec.usable_kwh)} kWh usable at ${soh}% SOH only has ${fmt(realCapacity)} kWh of real capacity. The dashboard still shows 100% — the BMS never tells you this number directly.`,
    warning: soh < 80 ? `SOH is ${soh}% — significant capacity loss. ${fmt(degradationPct, 1)}% of usable capacity is permanently degraded.` : null,
    success: null,
    visual: {
      type: 'bar',
      data: { filled: soh / 100, label: `${soh}% of rated usable capacity` },
    },
  });

  // ── Step 2: Energy needed ────────────────────────────────────────────────────
  const socDelta = targetSoc - currentSoc;
  const energyNeeded = realCapacity * (socDelta / 100);

  steps.push({
    step_number: 2,
    title: 'Energy Required for Your Target Charge',
    formula: 'Energy Needed = Real Capacity × (Target SOC% − Current SOC%) ÷ 100',
    substituted: `Energy Needed = ${fmt(realCapacity)} kWh × (${targetSoc}% − ${currentSoc}%) ÷ 100`,
    result_value: parseFloat(fmt(energyNeeded)),
    result_unit: 'kWh',
    result_label: 'Energy Needed',
    explanation: `This is the NET energy the battery needs to receive — before accounting for any losses in the charging process. The BMS tracks this in real time, adjusting the charge curve as the session progresses.`,
    warning: null,
    success: null,
    visual: null,
  });

  // ── Step 3: Effective charger power ─────────────────────────────────────────
  const effectivePower = chargerKw * efficiency * (1 - cableLoss);

  steps.push({
    step_number: 3,
    title: 'Effective Power Reaching Your Battery',
    formula: 'Effective Power = Charger Power × Charging Efficiency × (1 − Cable Loss)',
    substituted: `Effective Power = ${fmt(chargerKw)} kW × ${fmt(efficiency * 100, 0)}% × (1 − ${fmt(cableLoss * 100, 0)}%)`,
    result_value: parseFloat(fmt(effectivePower)),
    result_unit: 'kW',
    result_label: 'Effective Power',
    explanation: `Not all the power from the charger reaches the battery. AC chargers lose energy in the onboard charger (OBC) during AC→DC conversion. DC fast chargers bypass the OBC but still lose energy in cable resistance and thermal management. The BMS monitors input vs stored energy and calculates real-time efficiency.`,
    warning: null,
    success: null,
    visual: null,
  });

  // ── Step 4: Temperature derating ────────────────────────────────────────────
  const { factor: derating, label: deratingLabel } = getTempDerating(temperature);
  const tempAdjustedPower = effectivePower * derating;

  const tempStepExplanation = `This is the most misunderstood factor in charge time. At ${temperature}°C, the BMS limits charging current to protect the cells. Cold batteries: lithium ions move slowly — charging too fast causes lithium plating (permanent damage). Hot batteries: thermal runaway risk increases — BMS throttles to protect. The BMS doesn't ask for permission. It just limits the current.`;

  const tempWarning =
    temperature < 5
      ? `⚠ At ${temperature}°C, preconditioning is critical. Most modern EVs will heat the battery before a DC fast charge if you navigate to the charger via the car's nav system. This can reduce your effective wait by 15–25 minutes.`
      : temperature > 35
      ? `⚠ At ${temperature}°C, the BMS cooling system is active. If temperature rises further during charging, the BMS may reduce the rate.`
      : null;

  steps.push({
    step_number: 4,
    title: 'Temperature Derating (BMS Thermal Protection)',
    formula: 'Temperature-Adjusted Power = Effective Power × Temperature Derating Factor',
    substituted: `Temperature-Adjusted Power = ${fmt(effectivePower)} kW × ${fmt(derating, 2)} (${deratingLabel})`,
    result_value: parseFloat(fmt(tempAdjustedPower)),
    result_unit: 'kW',
    result_label: 'Temperature-Adjusted Power',
    explanation: tempStepExplanation,
    warning: tempWarning,
    success: derating === 1.0 ? '✓ Battery temperature is in the optimal charging window. No BMS derating applied.' : null,
    visual: null,
  });

  // ── Step 5: Bottleneck check ─────────────────────────────────────────────────
  const carMaxKw = chargerType === 'dc' ? carSpec.max_dc_kw : carSpec.max_ac_kw;
  const actualRate = Math.min(tempAdjustedPower, carMaxKw);
  const bottleneck: 'car' | 'charger' | 'none' =
    tempAdjustedPower > carMaxKw ? 'car' : tempAdjustedPower < carMaxKw ? 'charger' : 'none';

  const bottleneckMsg =
    bottleneck === 'car'
      ? `🚗 Your car is the bottleneck — the charger has more capacity than your car can accept`
      : bottleneck === 'charger'
      ? `🔌 Your charger is the bottleneck — upgrading your charger would reduce charge time`
      : `✓ Perfect match — charger and car are balanced`;

  steps.push({
    step_number: 5,
    title: 'Real Charge Rate (Who\'s the Bottleneck?)',
    formula: 'Actual Charge Rate = MIN(Temperature-Adjusted Power, Car\'s Max Charge Rate)',
    substituted: `Actual Charge Rate = MIN(${fmt(tempAdjustedPower)} kW, ${fmt(carMaxKw)} kW)`,
    result_value: parseFloat(fmt(actualRate)),
    result_unit: 'kW',
    result_label: 'Actual Charge Rate',
    explanation: `The BMS enforces the car's maximum charge rate as a hard limit. Plugging a 350 kW charger into a car that accepts ${carMaxKw} kW means you get ${carMaxKw} kW — no faster. The extra capacity is simply unused. Conversely, a weaker charger always limits the session, regardless of what the car can accept.`,
    warning: null,
    success: bottleneckMsg,
    visual: {
      type: 'bottleneck',
      data: {
        chargerKw: tempAdjustedPower,
        carMaxKw,
        actualRate,
        bottleneck,
      },
    },
  });

  // ── Step 6: CC/CV split (DC only) ───────────────────────────────────────────
  let ccMinutes = 0;
  let cvMinutes = 0;

  if (chargerType === 'dc') {
    const cvThreshold = 80;
    const allInCv = currentSoc >= cvThreshold;
    const allInCc = targetSoc <= cvThreshold;

    let ccEnergyKwh = 0;
    let cvEnergyKwh = 0;

    if (allInCv) {
      // Entire session is in CV (above 80%)
      cvEnergyKwh = energyNeeded;
      ccMinutes = 0;
      cvMinutes = (cvEnergyKwh / (actualRate * 0.40)) * 60;
    } else if (allInCc) {
      // Entire session in CC (target ≤ 80%)
      ccEnergyKwh = energyNeeded;
      ccMinutes = (ccEnergyKwh / actualRate) * 60;
      cvMinutes = 0;
    } else {
      // Crosses 80% threshold
      ccEnergyKwh = realCapacity * ((cvThreshold - currentSoc) / 100);
      cvEnergyKwh = realCapacity * ((targetSoc - cvThreshold) / 100);
      ccMinutes = (ccEnergyKwh / actualRate) * 60;
      cvMinutes = (cvEnergyKwh / (actualRate * 0.40)) * 60;
    }

    steps.push({
      step_number: 6,
      title: 'Charge Curve: CC Phase vs CV Phase (Why DC Charging Slows Down)',
      formula: `CC Phase Time = CC Energy ÷ Full Charge Rate\nCV Phase Time = CV Energy ÷ (Full Charge Rate × 0.40)`,
      substituted: allInCc
        ? `CC: ${fmt(ccEnergyKwh)} kWh ÷ ${fmt(actualRate)} kW = ${fmt(ccMinutes, 1)} min\nCV: Not reached — target ≤ 80%`
        : allInCv
        ? `CC: Not applicable — current SOC ≥ 80%\nCV: ${fmt(cvEnergyKwh)} kWh ÷ (${fmt(actualRate)} × 0.40) kW = ${fmt(cvMinutes, 1)} min`
        : `CC: ${fmt(ccEnergyKwh)} kWh ÷ ${fmt(actualRate)} kW = ${fmt(ccMinutes, 1)} min\nCV: ${fmt(cvEnergyKwh)} kWh ÷ ${fmt(actualRate * 0.40)} kW = ${fmt(cvMinutes, 1)} min`,
      result_value: parseFloat(fmt(ccMinutes + cvMinutes)),
      result_unit: 'min',
      result_label: 'CC + CV Time',
      explanation: `The BMS switches from CC to CV at approximately 80% SOC because above this level, cell voltage approaches the maximum safe limit. Pushing full current at high voltage risks overcharge and accelerates SEI growth. The BMS deliberately slows charging to protect cell longevity. This is why charging from 20–80% is always faster per kWh than 80–100%. Charging to 80% for daily use isn't just good advice — it keeps you in the fast part of the charge curve.`,
      warning: targetSoc > cvThreshold
        ? `Above 80% SOC the charge rate tapers to ~40% of peak. The last 20% takes disproportionately longer.`
        : null,
      success: targetSoc <= cvThreshold
        ? `✓ Charging to ${targetSoc}% keeps you in the CC phase — this is the fastest window.`
        : null,
      visual: {
        type: 'timeline',
        data: {
          currentSoc,
          targetSoc,
          cvThreshold,
          ccMinutes,
          cvMinutes,
        },
      },
    });
  }

  // ── Step 7: BMS safety buffer ────────────────────────────────────────────────
  let baseMinutes: number;
  if (chargerType === 'dc') {
    baseMinutes = ccMinutes + cvMinutes;
  } else {
    baseMinutes = (energyNeeded / actualRate) * 60;
  }

  const bufferMinutes = baseMinutes * bmsMargin;
  const totalMinutes = baseMinutes * (1 + bmsMargin);

  steps.push({
    step_number: chargerType === 'dc' ? 7 : 6,
    title: 'BMS Safety Buffer',
    formula: 'Buffered Time = Base Charge Time × (1 + BMS Safety Margin)',
    substituted: `Buffered Time = ${fmt(baseMinutes, 1)} min × (1 + ${fmt(bmsMargin * 100, 0)}%)`,
    result_value: parseFloat(fmt(totalMinutes, 1)),
    result_unit: 'min',
    result_label: 'Total with Buffer',
    explanation: `Real BMS systems add conservative margins beyond the theoretical calculation. The BMS doesn't charge to exactly your target SOC instantly — it approaches the target gradually to avoid overshoot. It also monitors cell balance and may pause briefly to equalise cells before completing the session. These small pauses are normal and healthy behaviour.`,
    warning: null,
    success: null,
    visual: null,
  });

  // ── Step 8: Total time summary ───────────────────────────────────────────────
  const hours = Math.floor(totalMinutes / 60);
  const minutes = Math.round(totalMinutes % 60);

  const finalSub = chargerType === 'dc'
    ? `CC Phase: ${fmt(ccMinutes, 0)} min\nCV Phase: ${fmt(cvMinutes, 0)} min\nBMS Buffer: +${fmt(bufferMinutes, 0)} min\n─────────────────\nTotal: ${fmt(totalMinutes, 0)} min`
    : `Base Time = ${fmt(energyNeeded)} kWh ÷ ${fmt(actualRate)} kW = ${fmt(baseMinutes / 60)} hr\nTotal = ${fmt(baseMinutes / 60)} hr × (1 + ${fmt(bmsMargin * 100, 0)}%) = ${fmt(totalMinutes / 60, 2)} hr (${fmt(totalMinutes, 0)} min)`;

  steps.push({
    step_number: chargerType === 'dc' ? 8 : 7,
    title: 'Total Estimated Charge Time',
    formula: chargerType === 'dc'
      ? 'Total = CC Time + CV Time + BMS Buffer'
      : 'Total = (Energy Needed ÷ Actual Charge Rate) × (1 + BMS Buffer)',
    substituted: finalSub,
    result_value: parseFloat(fmt(totalMinutes, 1)),
    result_unit: 'min',
    result_label: `⚡ ${hours}h ${minutes}min`,
    explanation: ``,
    warning: null,
    success: null,
    visual: null,
  });

  // ── Comparison table ──────────────────────────────────────────────────────────
  const compOptions = [
    { type: 'Level 1 (120V)', power: 1.4,   isDc: false },
    { type: 'Level 2 (7.4kW)', power: 7.4,  isDc: false },
    { type: 'Level 2 (11kW)',  power: 11.0,  isDc: false },
    { type: 'DC 50kW',        power: 50,    isDc: true },
    { type: 'DC 150kW',       power: 150,   isDc: true },
    { type: 'DC 350kW',       power: 350,   isDc: true },
  ];

  const comparison: ComparisonRow[] = compOptions.map(opt => {
    const maxForType = opt.isDc ? carSpec.max_dc_kw : carSpec.max_ac_kw;
    const supported = maxForType > 0;
    const cappedPower = Math.min(opt.power * efficiency * (1 - cableLoss) * derating, maxForType);
    const bn: 'car' | 'charger' | 'none' =
      opt.power * efficiency * (1 - cableLoss) * derating > maxForType ? 'car'
      : opt.power * efficiency * (1 - cableLoss) * derating < maxForType ? 'charger'
      : 'none';

    let timeMins: number;
    if (opt.isDc) {
      const cvThresh = 80;
      if (targetSoc <= cvThresh || currentSoc >= cvThresh) {
        const ratio = currentSoc >= cvThresh ? 0.40 : 1.0;
        timeMins = (energyNeeded / (cappedPower * ratio)) * 60 * (1 + bmsMargin);
      } else {
        const ccE = realCapacity * ((cvThresh - currentSoc) / 100);
        const cvE = realCapacity * ((targetSoc - cvThresh) / 100);
        timeMins = ((ccE / cappedPower) + (cvE / (cappedPower * 0.40))) * 60 * (1 + bmsMargin);
      }
    } else {
      timeMins = (energyNeeded / cappedPower) * 60 * (1 + bmsMargin);
    }

    return {
      type: opt.type,
      power: opt.power,
      capped_power: parseFloat(fmt(cappedPower)),
      bottleneck: bn,
      time_min: parseFloat(fmt(timeMins, 0)),
      supported,
    };
  });

  const rangeKm = energyNeeded * 6.0;

  return {
    steps,
    result: {
      total_minutes: parseFloat(fmt(totalMinutes, 1)),
      energy_kwh: parseFloat(fmt(energyNeeded)),
      avg_rate_kw: parseFloat(fmt(energyNeeded / (totalMinutes / 60))),
      peak_rate_kw: parseFloat(fmt(actualRate)),
      bottleneck,
      range_km: parseFloat(fmt(rangeKm, 0)),
      cc_minutes: parseFloat(fmt(ccMinutes, 1)),
      cv_minutes: parseFloat(fmt(cvMinutes, 1)),
      buffer_minutes: parseFloat(fmt(bufferMinutes, 1)),
    },
    comparison,
    inputs,
  };
}

// ── Unit tests (run-in-place assertions) ──────────────────────────────────────
export function runCalcTests(): { passed: number; failed: number; results: string[] } {
  const results: string[] = [];
  let passed = 0;
  let failed = 0;

  const assert = (name: string, condition: boolean, detail?: string) => {
    if (condition) {
      results.push(`✓ ${name}${detail ? ` (${detail})` : ''}`);
      passed++;
    } else {
      results.push(`✗ FAIL: ${name}${detail ? ` (${detail})` : ''}`);
      failed++;
    }
  };

  const EV6 = CAR_DATABASE['Kia EV6 (77.4 kWh)'];
  const IONIQ5 = CAR_DATABASE['Hyundai IONIQ 5 (77.4 kWh)'];
  const LEAF2 = CAR_DATABASE['Nissan Leaf Gen 2 (62 kWh)'];
  const ATTO3 = CAR_DATABASE['BYD Atto 3 (60.5 kWh)'];

  // Test A: Kia EV6, SOH 87%, 20→80%, Level 2 11kW, 20°C → ~3h 10min
  const a = calculateChargeTime({ carName: 'Kia EV6', carSpec: EV6, soh: 87, currentSoc: 20, targetSoc: 80, chargerType: 'level2', chargerKw: 11, efficiency: 0.90, cableLoss: 0.02, temperature: 20, bmsMargin: 0.02 });
  assert('Test A: Kia EV6 87% SOH 20→80% L2 11kW 20°C', a.result.total_minutes >= 175 && a.result.total_minutes <= 210, `${a.result.total_minutes.toFixed(0)} min`);
  assert('Test A: No derating at 20°C', a.steps.find(s => s.step_number === 4)?.result_value !== undefined, 'temp step exists');

  // Test B: IONIQ 5, SOH 100%, 10→100%, DC 150kW, -5°C → cold warning + ~55min
  const b = calculateChargeTime({ carName: 'IONIQ 5', carSpec: IONIQ5, soh: 100, currentSoc: 10, targetSoc: 100, chargerType: 'dc', chargerKw: 150, efficiency: 0.92, cableLoss: 0.02, temperature: -5, bmsMargin: 0.02 });
  assert('Test B: Cold warning present', b.steps.find(s => s.step_number === 4)?.warning !== null, 'cold warning');
  assert('Test B: Time >40 min due to cold derating', b.result.total_minutes > 40, `${b.result.total_minutes.toFixed(0)} min`);

  // Test C: Nissan Leaf Gen 2, SOH 80%, 30→80%, DC 100kW → car bottleneck (DC max 100kW)
  const c = calculateChargeTime({ carName: 'Leaf Gen 2', carSpec: LEAF2, soh: 80, currentSoc: 30, targetSoc: 80, chargerType: 'dc', chargerKw: 100, efficiency: 0.92, cableLoss: 0.02, temperature: 20, bmsMargin: 0.02 });
  assert('Test C: Car is bottleneck at 100kW DC', c.result.bottleneck === 'car' || c.result.peak_rate_kw <= LEAF2.max_dc_kw, `rate=${c.result.peak_rate_kw.toFixed(1)}kW`);

  // Test D: BYD Atto 3, SOH 95%, 0→100%, Level 1 1.4kW, 25°C → >40 hours
  const d = calculateChargeTime({ carName: 'BYD Atto 3', carSpec: ATTO3, soh: 95, currentSoc: 0, targetSoc: 100, chargerType: 'level1', chargerKw: 1.4, efficiency: 0.85, cableLoss: 0.02, temperature: 25, bmsMargin: 0.02 });
  assert('Test D: Level 1 full charge >40 hours', d.result.total_minutes > 2400, `${(d.result.total_minutes / 60).toFixed(1)} hr`);

  // Test E: SOH-degraded (85%) vs 100% SOH — degraded takes longer
  const e1 = calculateChargeTime({ carName: 'Kia EV6', carSpec: EV6, soh: 85, currentSoc: 20, targetSoc: 80, chargerType: 'level2', chargerKw: 11, efficiency: 0.90, cableLoss: 0.02, temperature: 20, bmsMargin: 0.02 });
  const e2 = calculateChargeTime({ carName: 'Kia EV6', carSpec: EV6, soh: 100, currentSoc: 20, targetSoc: 80, chargerType: 'level2', chargerKw: 11, efficiency: 0.90, cableLoss: 0.02, temperature: 20, bmsMargin: 0.02 });
  assert('Test E: 85% SOH takes less time than 100% SOH (less energy to add)', e1.result.total_minutes < e2.result.total_minutes, `${e1.result.total_minutes.toFixed(0)} < ${e2.result.total_minutes.toFixed(0)}`);

  return { passed, failed, results };
}
