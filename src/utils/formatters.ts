export const fmtV = (v: number) => `${v.toFixed(2)}V`;
export const fmtA = (v: number) => (v >= 0 ? `+${v.toFixed(0)}` : `${v.toFixed(0)}`) + 'A';
export const fmtTemp = (v: number) => `${v.toFixed(1)}°C`;
export const fmtPct = (v: number) => `${Math.round(v)}%`;
export const fmtMv = (v: number) => `${v.toFixed(0)}mV`;
export const fmtPackV = (v: number) => `${v.toFixed(1)}V`;
export const fmtTime = (ms: number) => {
  const s = ms / 1000;
  const min = Math.floor(s / 60);
  const sec = (s % 60).toFixed(1);
  return `${String(min).padStart(2,'0')}:${String(sec).padStart(4,'0')}`;
};
