export function formatCurrency(value: number): string {
  if (value >= 1_000_000_000) {
    return `$${(value / 1_000_000_000).toFixed(2)}B`;
  }
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(2)}M`;
  }
  if (value >= 1_000) {
    return `$${(value / 1_000).toFixed(1)}K`;
  }
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
}

export function formatCurrencyFull(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatPercentage(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatCellValue(value: string | number, format?: 'currency' | 'number' | 'text' | 'percentage'): string {
  if (value === null || value === undefined) return '—';
  if (format === 'currency' && typeof value === 'number') return formatCurrencyFull(value);
  if (format === 'number' && typeof value === 'number') return formatNumber(value);
  if (format === 'percentage' && typeof value === 'number') return formatPercentage(value);
  return String(value);
}
