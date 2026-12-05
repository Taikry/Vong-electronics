import type { Currency, Language } from '@vong/shared';

export function convertUsdToKhr(usd: number, rate = 4100): number {
  return Math.round((usd * rate) / 100) * 100;
}

export function formatUsd(usd: number): string {
  return `$${usd.toLocaleString('en-US', {
    minimumFractionDigits: usd % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  })}`;
}

export function formatKhr(khr: number): string {
  return `${Math.round(khr).toLocaleString('en-US')} ៛`;
}

export function formatDisplayPrice(usd: number, currency: Currency, exchangeRateKhr: number): string {
  if (currency === 'KHR') {
    return formatKhr(convertUsdToKhr(usd, exchangeRateKhr));
  }
  return formatUsd(usd);
}

export function formatDualPrice(usd: number, exchangeRateKhr: number): { usd: string; khr: string } {
  return {
    usd: formatUsd(usd),
    khr: formatKhr(convertUsdToKhr(usd, exchangeRateKhr))
  };
}

export function formatDateTime(iso: string, lang: Language): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === 'km' ? 'km-KH' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(date);
}
