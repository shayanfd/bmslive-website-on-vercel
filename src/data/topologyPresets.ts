export interface TopologyPreset {
  id: string;
  name: string;
  cellId: string;
  s: number;
  p: number;
  useCase: string;
  note: string;
}

export const TOPOLOGY_PRESETS: TopologyPreset[] = [
  { id: 'tesla_m3', name: 'Tesla Model 3 LR', cellId: 'panasonic-ncr21700a', s: 96, p: 46, useCase: 'passenger_ev', note: '~75 kWh, 250kW peak' },
  { id: 'byd_han', name: 'BYD Han EV', cellId: 'byd-blade-200ah', s: 104, p: 1, useCase: 'passenger_ev', note: '~77 kWh, LFP blade architecture' },
  { id: 'ford_f150', name: 'Ford F-150 Lightning', cellId: 'lg-e78-pouch-78ah', s: 96, p: 4, useCase: 'truck_ev', note: '~131 kWh extended range' },
  { id: 'ebike', name: 'E-bike (48V)', cellId: 'samsung-inr21700-50e', s: 13, p: 4, useCase: 'ebike', note: '~1.2 kWh, 48V nominal' },
  { id: 'powerwall', name: 'Home Storage', cellId: 'catl-lfp-280ah', s: 8, p: 4, useCase: 'home_storage', note: '~14.4 kWh, 25.6V' },
  { id: 'custom', name: 'Custom', cellId: '', s: 16, p: 2, useCase: 'custom', note: 'Start from scratch' },
];
