"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getProduct,
  isSubscriptionProduct,
  type Product,
} from "@/lib/products";

export type CartItem = {
  productId: string;
  quantity: number;
};

export type CartLine = CartItem & {
  product: Product;
  lineTotal: number;
};

type CartContextValue = {
  items: CartItem[];
  lines: CartLine[];
  itemCount: number;
  subtotal: number;
  currency: string;
  hasSubscription: boolean;
  addItem: (productId: string, quantity?: number) => string | null;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => string | null;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "netvalve-spike-cart";

function readStoredCart(): CartItem[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setItems(readStoredCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const addItem = useCallback((productId: string, quantity = 1) => {
    const product = getProduct(productId);
    if (!product) {
      return "Unknown product.";
    }

    let error: string | null = null;

    setItems((current) => {
      const currentProducts = current
        .map((item) => getProduct(item.productId))
        .filter((entry): entry is Product => Boolean(entry));
      const currentHasSubscription = currentProducts.some(isSubscriptionProduct);
      const addingSubscription = isSubscriptionProduct(product);

      if (currentHasSubscription && !addingSubscription) {
        error = "Clear the cart before adding one-time products.";
        return current;
      }

      if (!currentHasSubscription && addingSubscription && current.length > 0) {
        error = "Clear the cart before adding a subscription.";
        return current;
      }

      if (addingSubscription && current.length > 0) {
        error = "Only one subscription can be in the cart at a time.";
        return current;
      }

      const nextQuantity = addingSubscription ? 1 : quantity;
      const existing = current.find((item) => item.productId === productId);

      if (existing) {
        if (addingSubscription) {
          return current;
        }

        return current.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + nextQuantity }
            : item,
        );
      }

      return [...current, { productId, quantity: nextQuantity }];
    });

    return error;
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((current) =>
      current.filter((item) => item.productId !== productId),
    );
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const product = getProduct(productId);
    if (product && isSubscriptionProduct(product)) {
      return "Subscription quantity is fixed at 1.";
    }

    if (quantity <= 0) {
      setItems((current) =>
        current.filter((item) => item.productId !== productId),
      );
      return null;
    }

    setItems((current) =>
      current.map((item) =>
        item.productId === productId ? { ...item, quantity } : item,
      ),
    );

    return null;
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const lines = useMemo(() => {
    return items.flatMap((item) => {
      const product = getProduct(item.productId);
      if (!product) {
        return [];
      }

      return [
        {
          ...item,
          product,
          lineTotal: product.price * item.quantity,
        },
      ];
    });
  }, [items]);

  const value = useMemo<CartContextValue>(() => {
    const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
    const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
    const hasSubscription = lines.some((line) =>
      isSubscriptionProduct(line.product),
    );

    return {
      items,
      lines,
      itemCount,
      subtotal,
      currency: lines[0]?.product.currency ?? "USD",
      hasSubscription,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    };
  }, [items, lines, addItem, removeItem, updateQuantity, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }

  return context;
}
