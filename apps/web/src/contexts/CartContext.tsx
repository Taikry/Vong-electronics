import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { CartItemDTO } from '@vong/shared';
import { apiRequest } from '../lib/api';

interface CartSummary {
  subtotalUsd: number;
  discountUsd: number;
  deliveryFeeUsd: number;
  totalUsd: number;
  totalKhr: number;
}

interface CartPayload {
  items: CartItemDTO[];
  appliedCoupon: string | null;
  summary: CartSummary;
}

interface CartContextValue {
  items: CartItemDTO[];
  summary: CartSummary;
  appliedCoupon: string | null;
  loading: boolean;
  itemCount: number;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  refreshCart: (couponCode?: string) => Promise<void>;
  addItem: (productId: string, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

const EMPTY_SUMMARY: CartSummary = {
  subtotalUsd: 0,
  discountUsd: 0,
  deliveryFeeUsd: 0,
  totalUsd: 0,
  totalKhr: 0
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItemDTO[]>([]);
  const [summary, setSummary] = useState<CartSummary>(EMPTY_SUMMARY);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const applyPayload = (data: CartPayload) => {
    setItems(data.items);
    setSummary(data.summary);
    setAppliedCoupon(data.appliedCoupon);
  };

  const refreshCart = useCallback(async (couponCode?: string) => {
    setLoading(true);
    try {
      const q = couponCode ? `?couponCode=${encodeURIComponent(couponCode)}` : '';
      const data = await apiRequest<CartPayload>(`/cart${q}`);
      applyPayload(data);
    } catch {
      // Keep current state cleanly if API is temporarily unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCart();
  }, [refreshCart]);

  const openDrawer = () => setDrawerOpen(true);
  const closeDrawer = () => setDrawerOpen(false);

  const addItem = async (productId: string, quantity = 1) => {
    const data = await apiRequest<CartPayload>('/cart/items', {
      method: 'POST',
      body: { productId, quantity }
    });
    applyPayload(data);
    setDrawerOpen(true);
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    const data = await apiRequest<CartPayload>(`/cart/items/${productId}`, {
      method: 'PATCH',
      body: { quantity }
    });
    applyPayload(data);
  };

  const removeItem = async (productId: string) => {
    const data = await apiRequest<CartPayload>(`/cart/items/${productId}`, {
      method: 'DELETE'
    });
    applyPayload(data);
  };

  const clearCart = async () => {
    const data = await apiRequest<CartPayload>('/cart', { method: 'DELETE' });
    applyPayload(data);
  };

  const itemCount = items.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        summary,
        appliedCoupon,
        loading,
        itemCount,
        drawerOpen,
        openDrawer,
        closeDrawer,
        refreshCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
