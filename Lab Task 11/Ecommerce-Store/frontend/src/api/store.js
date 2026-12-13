const ACCOUNT_KEY = 'hp_lab11_account';
const GUEST_CART_KEY = 'hp_lab11_guest_cart';

export function signedInUser() {
  return JSON.parse(sessionStorage.getItem(ACCOUNT_KEY) || 'null');
}

export function setSignedInUser(user) {
  sessionStorage.setItem(ACCOUNT_KEY, JSON.stringify({ id: user.id }));
}

export function clearSignedInUser() {
  sessionStorage.removeItem(ACCOUNT_KEY);
}

export async function api(path, method = 'GET', body) {
  const options = { method };
  if (body !== undefined) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(body);
  }
  const response = await fetch('/api' + path, options);
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message || 'The request failed.');
    error.status = response.status;
    throw error;
  }
  return data;
}

export function guestCart() {
  return JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
}

export function saveGuestCart(items) {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

export async function getCartItems() {
  const user = signedInUser();
  if (!user) return guestCart();
  return (await api('/cart/' + user.id)).items;
}

export async function mergeGuestCart(userId) {
  const items = guestCart();
  while (items.length) {
    const { productId, quantity } = items[0];
    await api('/cart', 'POST', { userId, productId, quantity });
    items.shift();
    saveGuestCart(items);
  }
}

export function shippingCost(subtotal) {
  return subtotal >= 75 ? 0 : 7.99;
}

export function renderStars(rating) {
  const full = Math.round(rating);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}
