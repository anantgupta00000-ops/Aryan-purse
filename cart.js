const cartItemsContainer = document.getElementById('cartItems');
const cartTotalCount = document.getElementById('cartTotalCount');
const cartTotalAmount = document.getElementById('cartTotalAmount');
const checkoutButton = document.getElementById('checkoutButton');
const clearCartButton = document.getElementById('clearCartButton');
const cartCountElements = document.querySelectorAll('.cart-count');

const API_BASE = '';
const CART_STORAGE_KEY = 'aryan_purse_cart';
const PRODUCT_CATALOG = {
  'elegant-handbag': { name: 'Elegant Handbag', price: 1999, price_display: '₹1,999 / 12 pcs pack', image: 'WhatsApp Image 2026-08-05 at 4.34.40 PM.jpeg' },
  'leather-purse': { name: 'Leather Purse', price: 1499, price_display: '₹1,499 / 12 pcs pack', image: 'WhatsApp Image 2026-08-05 at 4.34.40 PM (1).jpeg' },
  'luxury-wallet': { name: 'Luxury Wallet', price: 999, price_display: '₹999 / 12 pcs pack', image: 'WhatsApp Image 2026-08-05 at 4.34.40 PM (2).jpeg' },
  'designer-tote': { name: 'Designer Tote', price: 2499, price_display: '₹2,499 / 12 pcs pack', image: 'WhatsApp Image 2026-08-05 at 4.34.41 PM.jpeg' },
  'signature-clutch': { name: 'Signature Clutch', price: 1299, price_display: '₹1,299 / 12 pcs pack', image: 'WhatsApp Image 2026-08-05 at 4.34.41 PM (1).jpeg' },
  'city-sling': { name: 'City Sling', price: 1799, price_display: '₹1,799 / 12 pcs pack', image: 'WhatsApp Image 2026-08-05 at 4.34.41 PM (2).jpeg' },
};

function getFallbackCart() {
  try {
    const rawCart = localStorage.getItem(CART_STORAGE_KEY);
    if (!rawCart) {
      return { cart_id: null, items: [], total_amount: 0, total_count: 0 };
    }

    const parsedCart = JSON.parse(rawCart);
    const items = Array.isArray(parsedCart.items) ? parsedCart.items : [];
    const total_count = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
    const total_amount = items.reduce((sum, item) => sum + ((item.price || 0) * (item.quantity || 0)), 0);

    return { cart_id: null, items, total_amount, total_count };
  } catch (error) {
    console.warn('Unable to parse fallback cart.', error);
    return { cart_id: null, items: [], total_amount: 0, total_count: 0 };
  }
}

function saveFallbackCart(cart) {
  const normalizedCart = {
    cart_id: null,
    items: Array.isArray(cart.items) ? cart.items : [],
    total_amount: cart.total_amount || 0,
    total_count: cart.total_count || 0,
  };
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(normalizedCart));
}

function createFallbackCartItem(productId, quantity = 1) {
  const product = PRODUCT_CATALOG[productId];
  if (!product) return null;

  return {
    product_id: productId,
    name: product.name,
    price: product.price,
    price_display: product.price_display,
    image: product.image,
    quantity,
    line_total: product.price * quantity,
  };
}

async function fetchCart() {
  if (window.location.protocol === 'file:') {
    return getFallbackCart();
  }

  const cartId = sessionStorage.getItem('cart_id');
  const headers = cartId ? { 'x-cart-id': cartId } : {};

  try {
    const response = await fetch(`${API_BASE}/cart`, { headers });
    if (!response.ok) {
      return getFallbackCart();
    }
    const cart = await response.json();
    if (Array.isArray(cart.items)) {
      saveFallbackCart(cart);
    }
    return cart;
  } catch (error) {
    console.warn('Backend unavailable, using local cart fallback.', error);
    return getFallbackCart();
  }
}

async function updateCartCount() {
  const cart = await fetchCart();
  cartCountElements.forEach(el => {
    el.textContent = cart.total_count || '0';
  });
}

function renderCart(cart) {
  if (!cartItemsContainer) {
    return;
  }

  cartItemsContainer.innerHTML = '';
  if (!cart.items.length) {
    cartItemsContainer.innerHTML = '<p>Your cart is empty.</p>';
    cartTotalCount.textContent = '0';
    cartTotalAmount.textContent = '₹0';
    return;
  }

  cart.items.forEach(item => {
    const itemCard = document.createElement('div');
    itemCard.className = 'cart-item';
    itemCard.innerHTML = `
      <h4>${item.name}</h4>
      <p>${item.price_display}</p>
      <p>Quantity: ${item.quantity}</p>
      <p>Total: ₹${item.line_total}</p>
      <button class="btn btn-secondary remove-button" data-product-id="${item.product_id}">Remove</button>
    `;
    cartItemsContainer.appendChild(itemCard);
  });

  cartTotalCount.textContent = String(cart.total_count);
  cartTotalAmount.textContent = `₹${cart.total_amount}`;
}

async function loadCart() {
  const cart = await fetchCart();
  if (cart.cart_id) sessionStorage.setItem('cart_id', cart.cart_id);
  renderCart(cart);
  updateCartCount();
}

async function addToCart(productId) {
  if (window.location.protocol === 'file:') {
    const fallbackCart = getFallbackCart();
    const product = createFallbackCartItem(productId, 1);
    if (!product) {
      alert('Product not found in the catalog.');
      return;
    }

    const existingItem = fallbackCart.items.find(item => item.product_id === productId);
    if (existingItem) {
      existingItem.quantity += 1;
      existingItem.line_total = existingItem.price * existingItem.quantity;
    } else {
      fallbackCart.items.push(product);
    }

    fallbackCart.total_count = fallbackCart.items.reduce((sum, item) => sum + item.quantity, 0);
    fallbackCart.total_amount = fallbackCart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    saveFallbackCart(fallbackCart);
    await loadCart();
    return;
  }

  const cartId = sessionStorage.getItem('cart_id');
  const headers = {
    'Content-Type': 'application/json',
    ...(cartId ? { 'x-cart-id': cartId } : {}),
  };

  try {
    const response = await fetch(`${API_BASE}/cart/add`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ product_id: productId, quantity: 1 }),
    });

    if (!response.ok) {
      throw new Error('API rejected the add-to-cart request.');
    }

    const result = await response.json();
    if (result.cart_id) sessionStorage.setItem('cart_id', result.cart_id);
    await loadCart();
    return;
  } catch (error) {
    console.warn('Backend unavailable for add-to-cart, using local fallback.', error);
  }

  const fallbackCart = getFallbackCart();
  const product = createFallbackCartItem(productId, 1);
  if (!product) {
    alert('Product not found in the catalog.');
    return;
  }

  const existingItem = fallbackCart.items.find(item => item.product_id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
    existingItem.line_total = existingItem.price * existingItem.quantity;
  } else {
    fallbackCart.items.push(product);
  }

  fallbackCart.total_count = fallbackCart.items.reduce((sum, item) => sum + item.quantity, 0);
  fallbackCart.total_amount = fallbackCart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  saveFallbackCart(fallbackCart);
  await loadCart();
}

const addToCartButtons = document.querySelectorAll('.add-to-cart');
addToCartButtons.forEach(button => {
  button.addEventListener('click', async () => {
    const productId = button.dataset.productId;
    if (productId) {
      await addToCart(productId);
    }
  });
});

async function removeFromCart(productId) {
  const cartId = sessionStorage.getItem('cart_id');
  if (!cartId) {
    const fallbackCart = getFallbackCart();
    fallbackCart.items = fallbackCart.items.filter(item => item.product_id !== productId);
    fallbackCart.total_count = fallbackCart.items.reduce((sum, item) => sum + item.quantity, 0);
    fallbackCart.total_amount = fallbackCart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    saveFallbackCart(fallbackCart);
    await loadCart();
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/cart/remove`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-cart-id': cartId,
      },
      body: JSON.stringify({ product_id: productId }),
    });

    if (!response.ok) {
      throw new Error('Unable to remove item from cart.');
    }

    await loadCart();
  } catch (error) {
    console.warn('Backend unavailable for remove, using fallback.', error);
    const fallbackCart = getFallbackCart();
    fallbackCart.items = fallbackCart.items.filter(item => item.product_id !== productId);
    fallbackCart.total_count = fallbackCart.items.reduce((sum, item) => sum + item.quantity, 0);
    fallbackCart.total_amount = fallbackCart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    saveFallbackCart(fallbackCart);
    await loadCart();
  }
}

async function clearCart() {
  const cartId = sessionStorage.getItem('cart_id');
  if (!cartId) {
    localStorage.removeItem(CART_STORAGE_KEY);
    await loadCart();
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/cart/clear`, {
      method: 'POST',
      headers: { 'x-cart-id': cartId },
    });

    if (!response.ok) {
      throw new Error('Unable to clear cart.');
    }

    await loadCart();
  } catch (error) {
    console.warn('Backend unavailable for clear, using fallback.', error);
    localStorage.removeItem(CART_STORAGE_KEY);
    await loadCart();
  }
}

async function checkoutCart() {
  const cartId = sessionStorage.getItem('cart_id');
  const fallbackCart = getFallbackCart();
  if (!cartId && !fallbackCart.items.length) {
    alert('Your cart is empty.');
    return;
  }

  const name = prompt('Enter your name for order confirmation:');
  const phone = prompt('Enter your phone number:');
  const city = prompt('Enter your city:');
  if (!name || !phone || !city) {
    alert('Name, phone, and city are required.');
    return;
  }
  const notes = prompt('Optional notes:') || '';

  if (!cartId) {
    const orderLines = fallbackCart.items.map(item => `${item.name} x${item.quantity} - ₹${item.line_total}`).join('\n');
    const message = [
      'Hello ARYAN PURSE,',
      'I want to place an order.',
      `Name: ${name}`,
      `Phone: ${phone}`,
      `City: ${city}`,
      `Notes: ${notes || 'None'}`,
      'Order details:',
      orderLines,
      `Total: ₹${fallbackCart.total_amount}`,
      'Please confirm the order and payment details.'
    ].join('\n');
    window.open(`https://wa.me/918750889940?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, phone, city, notes, cart_id: cartId }),
    });

    if (!response.ok) {
      throw new Error('Unable to create order.');
    }

    const result = await response.json();
    if (result.whatsapp_url) {
      window.open(result.whatsapp_url, '_blank', 'noopener');
    }
  } catch (error) {
    console.warn('Backend unavailable for checkout, opening fallback WhatsApp order.', error);
    const fallbackMessage = [
      'Hello ARYAN PURSE,',
      'I want to place an order.',
      `Name: ${name}`,
      `Phone: ${phone}`,
      `City: ${city}`,
      `Notes: ${notes || 'None'}`,
      'Order details:',
      fallbackCart.items.map(item => `${item.name} x${item.quantity} - ₹${item.line_total}`).join('\n'),
      `Total: ₹${fallbackCart.total_amount}`,
      'Please confirm the order and payment details.'
    ].join('\n');
    window.open(`https://wa.me/918750889940?text=${encodeURIComponent(fallbackMessage)}`, '_blank', 'noopener');
  }
}

cartItemsContainer && cartItemsContainer.addEventListener('click', (event) => {
  if (!(event.target instanceof HTMLElement)) return;
  if (event.target.matches('.remove-button')) {
    const productId = event.target.dataset.productId;
    if (productId) removeFromCart(productId);
  }
});

clearCartButton?.addEventListener('click', clearCart);
checkoutButton?.addEventListener('click', checkoutCart);

window.addEventListener('load', loadCart);
