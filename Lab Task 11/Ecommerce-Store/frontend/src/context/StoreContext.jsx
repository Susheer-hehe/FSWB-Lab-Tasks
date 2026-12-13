import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  api,
  signedInUser,
  setSignedInUser,
  clearSignedInUser,
  getCartItems,
  guestCart,
  saveGuestCart,
} from '../api/store';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [user, setUser] = useState(() => signedInUser());
  const [cartCount, setCartCount] = useState(0);

  const refreshCartCount = useCallback(async () => {
    try {
      const items = await getCartItems();
      setCartCount(items.reduce((total, item) => total + item.quantity, 0));
    } catch {
      setCartCount(0);
    }
  }, []);

  useEffect(() => {
    refreshCartCount();
  }, [user, refreshCartCount]);

  const login = (userData) => {
    setSignedInUser(userData);
    setUser({ id: userData.id });
  };

  const logout = () => {
    clearSignedInUser();
    setUser(null);
  };

  const addItemToCart = async (productId, quantity = 1) => {
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      throw new Error('Enter a positive quantity.');
    }
    const currentUser = signedInUser();
    if (currentUser) {
      await api('/cart', 'POST', { userId: currentUser.id, productId, quantity });
    } else {
      const items = guestCart();
      const existing = items.find((item) => item.productId === productId);
      if (existing) existing.quantity += quantity;
      else items.push({ productId, quantity });
      saveGuestCart(items);
    }
    await refreshCartCount();
    window.alert('Added to cart!');
  };

  return (
    <StoreContext.Provider
      value={{ user, cartCount, refreshCartCount, login, logout, addItemToCart }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
