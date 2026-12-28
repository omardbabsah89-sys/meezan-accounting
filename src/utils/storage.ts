import type { CurrencyCode } from '../types';

export const CURRENCIES: Record<CurrencyCode, { symbol: string; label: string }> = {
  JOD: { symbol: 'د.أ', label: 'دينار أردني (د.أ)' },
  SAR: { symbol: 'ر.س', label: 'ريال سعودي (ر.س)' },
  AED: { symbol: 'د.إ', label: 'درهم إماراتي (د.إ)' },
  EGP: { symbol: 'ج.م', label: 'جنيه مصري (ج.م)' },
  USD: { symbol: '$', label: 'دولار أمريكي ($)' },
};

export function formatMoney(value: number, currency: CurrencyCode, decimals = 0): string {
  const safe = Number.isFinite(value) ? value : 0;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Math.abs(safe));
  const symbol = CURRENCIES[currency].symbol;
  return safe < 0 ? `(${formatted}) ${symbol}` : `${formatted} ${symbol}`;
}

export function formatNumber(value: number, decimals = 2): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}
