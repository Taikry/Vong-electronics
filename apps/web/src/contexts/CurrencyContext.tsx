import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Currency } from '@vong/shared';
import { formatDisplayPrice, formatDualPrice } from '../lib/format';
import { useSettings } from './SettingsContext';

interface CurrencyContextValue {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  formatPrice: (usd: number) => string;
  formatBoth: (usd: number) => { usd: string; khr: string };
}

const STORAGE_KEY = 'vong_currency';
const CurrencyContext = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings();
  const [currency, setCurrencyState] = useState<Currency>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'KHR' ? 'KHR' : 'USD';
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, currency);
  }, [currency]);

  const formatPrice = (usd: number) =>
    formatDisplayPrice(usd, currency, settings.exchangeRateKhr);

  const formatBoth = (usd: number) => formatDualPrice(usd, settings.exchangeRateKhr);

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency: setCurrencyState,
        formatPrice,
        formatBoth
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used inside CurrencyProvider');
  return ctx;
}
