const accountKey = 'hp_lab10_account';
const guestCartKey = 'hp_lab10_guest_cart';

function signedInUser() {
  return JSON.parse(sessionStorage.getItem(accountKey) || 'null');
}

async function api(path, method = 'GET', body) {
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

function guestCart() {
  return JSON.parse(localStorage.getItem(guestCartKey) || '[]');
}

function saveGuestCart(items) {
  localStorage.setItem(guestCartKey, JSON.stringify(items));
}

async function getCartItems() {
  const user = signedInUser();
  if (!user) return guestCart();
  return (await api('/cart/' + user.id)).items;
}

async function mergeGuestCart(userId) {
  const items = guestCart();
  while (items.length) {
    const { productId, quantity } = items[0];
    await api('/cart', 'POST', { userId, productId, quantity });
    items.shift();
    saveGuestCart(items);
  }
}

async function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  if (!badge) return;
  try {
    const items = await getCartItems();
    badge.textContent = items.reduce((total, item) => total + item.quantity, 0);
  } catch {
    badge.textContent = '–';
  }
}

async function addToCart(productId, quantity = 1) {
  try {
    if (!Number.isSafeInteger(quantity) || quantity < 1) throw new Error('Enter a positive quantity.');
    const user = signedInUser();
    if (user) {
      await api('/cart', 'POST', { userId: user.id, productId, quantity });
    } else {
      const items = guestCart();
      const existing = items.find(item => item.productId === productId);
      if (existing) existing.quantity += quantity;
      else items.push({ productId, quantity });
      saveGuestCart(items);
    }
    await updateCartBadge();
    window.alert('Added to cart!');
  } catch (error) {
    window.alert(error.message);
  }
}

function updateAuthNav() {
  const link = document.getElementById('auth-links');
  if (!link) return;
  if (signedInUser()) {
    link.innerHTML = '<a class="nav-link" href="#">Log out</a>';
    link.className = 'nav-item';
    link.firstElementChild.addEventListener('click', (event) => {
      event.preventDefault();
      sessionStorage.removeItem(accountKey);
      window.location.reload();
    });
  } else {
    link.outerHTML = '<li class="nav-item"><a class="nav-link" href="login.html">Log in</a></li><li class="nav-item"><a class="nav-link" href="signup.html">Sign up</a></li>';
  }
}

function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, char => entities[char]);
}

function stars(rating) {
  const full = Math.round(rating);
  return '&#9733;'.repeat(full) + '&#9734;'.repeat(5 - full);
}

function shippingCost(subtotal) {
  return subtotal >= 75 ? 0 : 7.99;
}
