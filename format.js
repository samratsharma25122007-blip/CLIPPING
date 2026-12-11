const inrFmt = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
export const inr = (n) => '₹' + inrFmt.format(Math.round(n || 0));
export const num = (n) => inrFmt.format(Math.round(n || 0));
export const compact = (n) => {
  n = n || 0;
  if (n >= 1e7) return (n / 1e7).toFixed(1).replace(/\.0$/, '') + 'Cr';
  if (n >= 1e5) return (n / 1e5).toFixed(1).replace(/\.0$/, '') + 'L';
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(Math.round(n));
};
export const pct = (a, b) => (b ? Math.min(100, Math.max(0, (a / b) * 100)) : 0);
export const DAY = 86400000;
export const fmtDate = (t) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const fmtShort = (t) => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
export const ago = (t) => {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return Math.floor(s / 60) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  return Math.floor(s / 86400) + 'd ago';
};
export const daysLeft = (t) => Math.max(0, Math.ceil((t - Date.now()) / DAY));
export const uid = (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 9);
