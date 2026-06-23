import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { api } from '../lib/api';
import { Dish, CartItem as CartItemType } from '../types';

interface CartContextType {
  items: CartItemType[];
  addItem: (dish: Dish) => Promise<void>;
  removeItem: (dishId: number) => Promise<void>;
  updateQuantity: (dishId: number, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  totalItems: number;
  totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState<CartItemType[]>([]);

  useEffect(() => {
    if (isAuthenticated) {
      api<CartItemType[]>('/cart')
        .then(setItems)
        .catch(() => setItems([]));
    } else {
      setItems([]);
    }
  }, [isAuthenticated]);

  const addItem = useCallback(async (dish: Dish) => {
    const existing = items.find((i) => i.dish_id === dish.id);
    if (existing) {
      const updated = await api<CartItemType>(`/cart/${existing.id}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity: existing.quantity + 1 }),
      });
      setItems((prev) =>
        prev.map((i) => (i.id === updated.id ? updated : i)),
      );
    } else {
      const created = await api<CartItemType>('/cart', {
        method: 'POST',
        body: JSON.stringify({ dish_id: dish.id, quantity: 1 }),
      });
      setItems((prev) => [...prev, created]);
    }
  }, [items]);

  const removeItem = useCallback(async (dishId: number) => {
    const item = items.find((i) => i.dish_id === dishId);
    if (!item) return;
    await api(`/cart/${item.id}`, { method: 'DELETE' });
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  }, [items]);

  const updateQuantity = useCallback(async (dishId: number, quantity: number) => {
    const item = items.find((i) => i.dish_id === dishId);
    if (!item) return;

    if (quantity <= 0) {
      await api(`/cart/${item.id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      return;
    }

    const updated = await api<CartItemType>(`/cart/${item.id}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });
    setItems((prev) =>
      prev.map((i) => (i.id === updated.id ? updated : i)),
    );
  }, [items]);

  const clearCart = useCallback(async () => {
    for (const item of items) {
      await api(`/cart/${item.id}`, { method: 'DELETE' });
    }
    setItems([]);
  }, [items]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce(
    (sum, i) => sum + i.dish.price * i.quantity,
    0,
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
