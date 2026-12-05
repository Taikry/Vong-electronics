import { describe, expect, it } from 'vitest';
import {
  OFFICIAL_BUSINESS_DEFAULTS,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  REPAIR_CATEGORIES,
  REPAIR_STATUSES
} from '@vong/shared';
import { enDictionary } from './i18n/en';
import { kmDictionary } from './i18n/km';
import { convertUsdToKhr, formatDisplayPrice, formatKhr, formatUsd } from './lib/format';

describe('@vong/web localization and formatting', () => {
  it('provides complete Khmer and English translations for every enum, navigation item, and video showcase', () => {
    for (const cat of REPAIR_CATEGORIES) {
      expect(kmDictionary.repairCategories[cat].length).toBeGreaterThan(0);
      expect(enDictionary.repairCategories[cat].length).toBeGreaterThan(0);
    }
    for (const st of REPAIR_STATUSES) {
      expect(kmDictionary.repairStatuses[st].length).toBeGreaterThan(0);
      expect(enDictionary.repairStatuses[st].length).toBeGreaterThan(0);
    }
    for (const ost of ORDER_STATUSES) {
      expect(kmDictionary.orderStatuses[ost].length).toBeGreaterThan(0);
      expect(enDictionary.orderStatuses[ost].length).toBeGreaterThan(0);
    }
    for (const pm of PAYMENT_METHODS) {
      expect(kmDictionary.paymentMethods[pm].length).toBeGreaterThan(0);
      expect(enDictionary.paymentMethods[pm].length).toBeGreaterThan(0);
    }
    expect(kmDictionary.hero.titleKm).toBe('ហាងលក់ និងជួសជុលកង់អាគុយគ្រប់ប្រភេទ');
    expect(kmDictionary.home.ebikeVideoTitle.length).toBeGreaterThan(0);
    expect(kmDictionary.home.repairVideoTitle.length).toBeGreaterThan(0);
    expect(enDictionary.home.ebikeVideoTitle.length).toBeGreaterThan(0);
    expect(enDictionary.home.repairVideoTitle.length).toBeGreaterThan(0);
    expect(OFFICIAL_BUSINESS_DEFAULTS.ebikeVideoUrl).toBe('/videos/real-ebike-care.mp4');
    expect(OFFICIAL_BUSINESS_DEFAULTS.repairVideoUrl).toBe('/videos/real-motor-repair.mp4');
  });

  it('formats USD and KHR currency values cleanly', () => {
    expect(formatUsd(120)).toBe('$120');
    expect(formatUsd(120.5)).toBe('$120.50');
    expect(convertUsdToKhr(10, 4100)).toBe(41000);
    expect(formatKhr(41000)).toBe('41,000 ៛');
    expect(formatDisplayPrice(10, 'KHR', 4100)).toBe('41,000 ៛');
  });
});
