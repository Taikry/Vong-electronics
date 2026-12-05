import type { CouponDiscountType } from '@prisma/client';
import type { Currency } from '@vong/shared';

export interface PricedLineInput {
  productId: string;
  regularPriceUsd: number;
  salePriceUsd: number | null;
  quantity: number;
}

export interface CouponInput {
  code: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minOrderUsd: number;
}

export interface OrderPricingResult {
  subtotalUsd: number;
  discountUsd: number;
  deliveryFeeUsd: number;
  totalUsd: number;
  totalKhr: number;
  lineItems: Array<{
    productId: string;
    unitPriceUsd: number;
    quantity: number;
    lineTotalUsd: number;
  }>;
}

export function roundUsd(value: number): number {
  return Math.round(value * 100) / 100;
}

export function convertUsdToKhr(usd: number, exchangeRateKhr: number): number {
  // Round to nearest 100 Riel per standard Cambodian retail convention
  return Math.round((usd * exchangeRateKhr) / 100) * 100;
}

export function calculateOrderPricing(params: {
  items: PricedLineInput[];
  deliveryFeeUsd: number;
  exchangeRateKhr: number;
  coupon?: CouponInput | null;
  currency?: Currency;
}): OrderPricingResult {
  const lineItems = params.items.map((item) => {
    const effective =
      item.salePriceUsd !== null && item.salePriceUsd < item.regularPriceUsd
        ? item.salePriceUsd
        : item.regularPriceUsd;
    const unitPriceUsd = roundUsd(effective);
    const lineTotalUsd = roundUsd(unitPriceUsd * item.quantity);
    return {
      productId: item.productId,
      unitPriceUsd,
      quantity: item.quantity,
      lineTotalUsd
    };
  });

  const subtotalUsd = roundUsd(lineItems.reduce((acc, l) => acc + l.lineTotalUsd, 0));

  let discountUsd = 0;
  if (params.coupon && subtotalUsd >= params.coupon.minOrderUsd) {
    if (params.coupon.discountType === 'PERCENT') {
      discountUsd = roundUsd((subtotalUsd * Math.min(100, params.coupon.discountValue)) / 100);
    } else {
      discountUsd = roundUsd(Math.min(subtotalUsd, params.coupon.discountValue));
    }
  }

  const deliveryFeeUsd = roundUsd(Math.max(0, params.deliveryFeeUsd));
  const totalUsd = roundUsd(Math.max(0, subtotalUsd - discountUsd + deliveryFeeUsd));
  const totalKhr = convertUsdToKhr(totalUsd, params.exchangeRateKhr);

  return {
    subtotalUsd,
    discountUsd,
    deliveryFeeUsd,
    totalUsd,
    totalKhr,
    lineItems
  };
}
