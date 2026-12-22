export type UseCaseId = 'passenger_ev' | 'truck_ev' | 'commercial' | 'ebike' | 'home_storage' | 'marine' | 'custom';

export interface UseCaseRequirements {
  id: UseCaseId;
  label: string;
  icon: string;
  energyKwhMin: number;
  energyKwhMax: number;
  voltageMin: number;
  voltageMax: number;
  continuousPowerKwMin: number;
  continuousPowerKwIdeal: number;
  peakPowerKwMin: number;
  peakPowerKwIdeal: number;
  fastChargeKwMin: number;
  fastChargeKwIdeal: number;
  cycleLifeMin: number;
  acceptableChemistries: string[];
  weightKgMax: number;
  volumeLMax: number;
  description: string;
}

export const USE_CASES: UseCaseRequirements[] = [
  {
    id: 'passenger_ev', label: 'Passenger EV', icon: '🚗',
    energyKwhMin: 40, energyKwhMax: 120,
    voltageMin: 300, voltageMax: 800,
    continuousPowerKwMin: 50, continuousPowerKwIdeal: 120,
    peakPowerKwMin: 100, peakPowerKwIdeal: 250,
    fastChargeKwMin: 50, fastChargeKwIdeal: 150,
    cycleLifeMin: 800,
    acceptableChemistries: ['NCA', 'NMC', 'LFP', 'NCA-Si', 'Solid-State'],
    weightKgMax: 700,
    volumeLMax: 400,
    description: 'Sedan, SUV, or hatchback. Target: 300+ km range, 150+ kW peak power, DC fast charging.'
  },
  {
    id: 'truck_ev', label: 'Light Truck / Pickup', icon: '🛻',
    energyKwhMin: 80, energyKwhMax: 200,
    voltageMin: 400, voltageMax: 800,
    continuousPowerKwMin: 100, continuousPowerKwIdeal: 200,
    peakPowerKwMin: 200, peakPowerKwIdeal: 500,
    fastChargeKwMin: 80, fastChargeKwIdeal: 200,
    cycleLifeMin: 800,
    acceptableChemistries: ['NCA', 'NMC', 'LFP', 'NCA-Si', 'Solid-State'],
    weightKgMax: 1500,
    volumeLMax: 700,
    description: 'Pickup truck or light commercial vehicle. High energy, high power, towing capability.'
  },
  {
    id: 'commercial', label: 'Heavy Commercial / Bus', icon: '🚌',
    energyKwhMin: 200, energyKwhMax: 800,
    voltageMin: 600, voltageMax: 900,
    continuousPowerKwMin: 150, continuousPowerKwIdeal: 300,
    peakPowerKwMin: 250, peakPowerKwIdeal: 500,
    fastChargeKwMin: 50, fastChargeKwIdeal: 150,
    cycleLifeMin: 3000,
    acceptableChemistries: ['LFP', 'LTO', 'NMC'],
    weightKgMax: 5000,
    volumeLMax: 2000,
    description: 'Transit bus, delivery truck, or heavy equipment. Long cycle life and daily recharge.'
  },
  {
    id: 'ebike', label: 'E-bike / Scooter', icon: '🛴',
    energyKwhMin: 0.3, energyKwhMax: 5,
    voltageMin: 24, voltageMax: 72,
    continuousPowerKwMin: 0.25, continuousPowerKwIdeal: 1,
    peakPowerKwMin: 0.5, peakPowerKwIdeal: 3,
    fastChargeKwMin: 0.1, fastChargeKwIdeal: 1,
    cycleLifeMin: 500,
    acceptableChemistries: ['NMC', 'NCA', 'LFP'],
    weightKgMax: 6,
    volumeLMax: 4,
    description: 'E-bike, scooter, or micromobility. Compact, light, low voltage system.'
  },
  {
    id: 'home_storage', label: 'Home Energy Storage', icon: '🏠',
    energyKwhMin: 5, energyKwhMax: 50,
    voltageMin: 24, voltageMax: 200,
    continuousPowerKwMin: 2, continuousPowerKwIdeal: 5,
    peakPowerKwMin: 3, peakPowerKwIdeal: 10,
    fastChargeKwMin: 1, fastChargeKwIdeal: 5,
    cycleLifeMin: 3000,
    acceptableChemistries: ['LFP', 'LTO'],
    weightKgMax: 200,
    volumeLMax: 100,
    description: 'Solar storage, off-grid, or grid backup. Long life and safety are paramount.'
  },
  {
    id: 'marine', label: 'Marine / Off-Grid', icon: '⛵',
    energyKwhMin: 5, energyKwhMax: 100,
    voltageMin: 12, voltageMax: 96,
    continuousPowerKwMin: 2, continuousPowerKwIdeal: 20,
    peakPowerKwMin: 5, peakPowerKwIdeal: 50,
    fastChargeKwMin: 1, fastChargeKwIdeal: 10,
    cycleLifeMin: 1000,
    acceptableChemistries: ['LFP', 'LTO'],
    weightKgMax: 500,
    volumeLMax: 250,
    description: 'Marine propulsion or house battery. Salt air, vibration, wide temperature range.'
  },
  {
    id: 'custom', label: 'Custom', icon: '⚙️',
    energyKwhMin: 0, energyKwhMax: 9999,
    voltageMin: 0, voltageMax: 9999,
    continuousPowerKwMin: 0, continuousPowerKwIdeal: 0,
    peakPowerKwMin: 0, peakPowerKwIdeal: 0,
    fastChargeKwMin: 0, fastChargeKwIdeal: 0,
    cycleLifeMin: 0,
    acceptableChemistries: ['NCA', 'NMC', 'LFP', 'LTO', 'NCA-Si', 'Solid-State'],
    weightKgMax: 99999,
    volumeLMax: 99999,
    description: 'Define your own requirements.'
  },
];
