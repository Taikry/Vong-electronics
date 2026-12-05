import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { OFFICIAL_BUSINESS_DEFAULTS, type BusinessSettingsPublicDTO } from '@vong/shared';
import { apiRequest } from '../lib/api';

const FALLBACK_SETTINGS: BusinessSettingsPublicDTO = {
  businessName: OFFICIAL_BUSINESS_DEFAULTS.businessName,
  taglineKm: OFFICIAL_BUSINESS_DEFAULTS.taglineKm,
  taglineEn: OFFICIAL_BUSINESS_DEFAULTS.taglineEn,
  phone: OFFICIAL_BUSINESS_DEFAULTS.phone,
  telegramUrl: OFFICIAL_BUSINESS_DEFAULTS.telegramUrl,
  facebookUrl: OFFICIAL_BUSINESS_DEFAULTS.facebookUrl,
  googleMapsUrl: OFFICIAL_BUSINESS_DEFAULTS.googleMapsUrl,
  email: null,
  streetAddressKm: null,
  streetAddressEn: null,
  businessHoursKm: null,
  businessHoursEn: null,
  logoUrl: null,
  defaultLanguage: OFFICIAL_BUSINESS_DEFAULTS.defaultLanguage,
  defaultCurrency: OFFICIAL_BUSINESS_DEFAULTS.defaultCurrency,
  exchangeRateKhr: OFFICIAL_BUSINESS_DEFAULTS.exchangeRateKhr,
  defaultDeliveryFeeUsd: OFFICIAL_BUSINESS_DEFAULTS.defaultDeliveryFeeUsd,
  warrantyPolicyKm: null,
  warrantyPolicyEn: null,
  abaConfigured: false,
  abaAccountName: null,
  abaAccountNumber: null,
  khqrConfigured: false,
  bakongAccountId: null,
  seoTitleKm: null,
  seoTitleEn: null,
  seoDescriptionKm: null,
  seoDescriptionEn: null,
  ebikeVideoUrl: OFFICIAL_BUSINESS_DEFAULTS.ebikeVideoUrl,
  repairVideoUrl: OFFICIAL_BUSINESS_DEFAULTS.repairVideoUrl
};

interface SettingsContextValue {
  settings: BusinessSettingsPublicDTO;
  refreshSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<BusinessSettingsPublicDTO>(FALLBACK_SETTINGS);

  const refreshSettings = useCallback(async () => {
    try {
      const data = await apiRequest<BusinessSettingsPublicDTO>('/settings');
      setSettings(data);
    } catch {
      // Retain official static fallback constants if API is offline during initial preview
    }
  }, []);

  useEffect(() => {
    void refreshSettings();
  }, [refreshSettings]);

  return (
    <SettingsContext.Provider value={{ settings, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
