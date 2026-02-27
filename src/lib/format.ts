export function formatDzd(amount: number) {
  const rounded = Math.round(amount);
  return new Intl.NumberFormat("fr-DZ", { maximumFractionDigits: 0 }).format(rounded) + " DA";
}
