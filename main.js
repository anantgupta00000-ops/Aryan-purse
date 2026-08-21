const WHOLESALE_MINIMUM = 10000;
const CART_STORAGE_KEY = 'aryanPurseCart';
const ORDER_STORAGE_KEY = 'aryanPurseLastOrder';
const WHATSAPP_NUMBER = '918750889940';
const FALLBACK_IMAGE = 'WhatsApp Image 2026-08-05 at 4.34.40 PM.jpeg';

const PRODUCT_CATALOG = [
    ['elegant-handbag', 'Elegant Handbag', 300, 'WhatsApp Image 2026-08-05 at 4.34.40 PM.jpeg'],
    ['leather-purse', 'Leather Purse', 300, 'WhatsApp Image 2026-08-05 at 4.34.40 PM (1).jpeg'],
    ['luxury-wallet', 'Luxury Wallet', 420, 'WhatsApp Image 2026-08-05 at 4.34.40 PM (2).jpeg'],
    ['designer-tote', 'Designer Tote', 420, 'WhatsApp Image 2026-08-05 at 4.34.41 PM.jpeg'],
    ['signature-clutch', 'Signature Clutch', 480, 'WhatsApp Image 2026-08-05 at 4.34.41 PM (1).jpeg'],
    ['city-sling', 'City Sling', 420, 'WhatsApp Image 2026-08-05 at 4.34.41 PM (2).jpeg'],
    ['velvet-mini-purse', 'Velvet Mini Purse', 480, 'WhatsApp Image 2026-08-05 at 4.34.42 PM.jpeg'],
    ['premium-crossbody', 'Premium Crossbody', 480, 'WhatsApp Image 2026-08-05 at 4.34.42 PM (1).jpeg'],
    ['modern-satchel', 'Modern Satchel', 660, 'WhatsApp Image 2026-08-05 at 4.34.42 PM (2).jpeg'],
    ['bridal-evening-purse', 'Bridal Evening Purse', 1920, 'WhatsApp Image 2026-08-10 at 4.08.10 PM.jpeg'],
    ['luxury-evening-clutch', 'Luxury Evening Clutch', 170, 'WhatsApp Image 2026-08-10 at 4.08.10 PM (1).jpeg'],
    ['classic-diamond-purse', 'Classic Diamond Purse', 180, 'WhatsApp Image 2026-08-10 at 4.08.11 PM (1).jpeg'],
    ['royal-mini-wallet', 'Royal Mini Wallet', 1920, 'WhatsApp Image 2026-08-10 at 4.08.11 PM (2).jpeg'],
    ['glossy-party-purse', 'Glossy Party Purse', 192, 'WhatsApp Image 2026-08-10 at 4.08.12 PM.jpeg'],
    ['fancy-office-tote', 'Fancy Office Tote', 576, 'WhatsApp Image 2026-08-10 at 4.08.12 PM (1).jpeg'],
    ['trendy-tote', 'Trendy Tote', 480, 'WhatsApp Image 2026-08-10 at 4.08.12 PM (2).jpeg'],
    ['golden-evening-purse', 'Golden Evening Purse', 660, 'WhatsApp Image 2026-08-10 at 4.08.12 PM (3).jpeg'],
    ['hard-leather-purse', 'Hard Leather Purse', 2160, 'WhatsApp Image 2026-08-10 at 4.08.13 PM.jpeg'],
    ['elegant-day-purse', 'Elegant Day Purse', 168, 'WhatsApp Image 2026-08-10 at 4.08.13 PM (1).jpeg'],
    ['chic-carryall-purse', 'Chic Carryall Purse', 180, 'WhatsApp Image 2026-08-10 at 4.08.14 PM.jpeg'],
    ['luxury-travel-purse', 'Luxury Travel Purse', 480, 'WhatsApp Image 2026-08-10 at 4.08.14 PM (1).jpeg'],
    ['premium-party-purse', 'Premium Party Purse', 480, 'WhatsApp Image 2026-08-10 at 4.08.14 PM (2).jpeg'],
].map(([id, name, price, image]) => ({ id, name, price, image }));

const PRODUCTS = Object.fromEntries(PRODUCT_CATALOG.map(product => [product.id, product]));
const formatINR = value => `₹${Number(value || 0).toLocaleString('en-IN')}`;
const getCart = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '{}');
        return saved && typeof saved === 'object' ? saved : {};
    } catch { return {}; }
};
const saveCart = cart => localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
const cartItems = () => Object.entries(getCart()).map(([id, quantity]) => ({ product: PRODUCTS[id], quantity: Number(quantity) })).filter(item => item.product && item.quantity > 0);
const cartStats = () => cartItems().reduce((stats, item) => ({ quantity: stats.quantity + item.quantity, total: stats.total + item.product.price * item.quantity }), { quantity: 0, total: 0 });

function toast(message) {
    let element = document.getElementById('toast');
    if (!element) { element = document.createElement('div'); element.id = 'toast'; element.className = 'toast'; document.body.appendChild(element); }
    element.textContent = `✓ ${message}`;
    element.classList.add('visible');
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(() => element.classList.remove('visible'), 2200);
}

function updateCartBadge() {
    const { quantity } = cartStats();
    document.querySelectorAll('.cart-count').forEach(element => { element.textContent = quantity; });
}

function productCard(product) {
    return `<article class="product-card"><img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'"><div class="product-body"><h3>${product.name}</h3><p class="price">${formatINR(product.price)}</p><button class="btn btn-primary add-to-cart" data-product-id="${product.id}">Add to Cart</button></div></article>`;
    return `<article class="product-card"><img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'"><div class="product-body"><p class="pack-size">12 Pieces</p><h3>${product.name}</h3><p class="price">${formatINR(product.price)}</p><button class="btn btn-primary add-to-cart" data-product-id="${product.id}">Add to Cart</button></div></article>`;
}

function renderProducts() {
    document.querySelectorAll('[data-product-grid]').forEach(grid => {
        const featured = grid.dataset.productGrid === 'featured';
        grid.innerHTML = (featured ? PRODUCT_CATALOG.slice(0, 3) : PRODUCT_CATALOG).map(productCard).join('');
    });
    const count = document.getElementById('productCount');
    if (count) count.textContent = `${PRODUCT_CATALOG.length} products`;
}

function addToCart(id) {
    if (!PRODUCTS[id]) return;
    const cart = getCart();
    cart[id] = (Number(cart[id]) || 0) + 1;
    saveCart(cart); updateCartBadge(); toast('Added to cart');
}

function renderCart() {
    const container = document.getElementById('cartItems');
    if (!container) return;
    const items = cartItems();
    const stats = cartStats();
    container.innerHTML = items.length ? items.map(({ product, quantity }) => `<article class="cart-item"><div class="cart-item-image"><img src="${product.image}" alt="${product.name}" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'></div><div class="cart-item-details"><p class="pack-size">12 Pieces</p><h3>${product.name}</h3><p>${formatINR(product.price)} each</p><div class="quantity-control"><button class="qty-btn" aria-label="Decrease ${product.name} quantity" data-action="decrease" data-product-id="${product.id}">−</button><strong>${quantity}</strong><button class="qty-btn" aria-label="Increase ${product.name} quantity" data-action="increase" data-product-id="${product.id}">+</button></div><p><strong>Item Total: ${formatINR(product.price * quantity)}</strong></p><button class="remove-button" data-product-id="${product.id}">Remove</button></div></article>`).join('') : '<div class="empty-cart"><h3>Your wholesale cart is empty.</h3><p>Add products from the collection to start your order.</p><a class="btn btn-primary" href="shop.html">Continue Shopping</a></div>';
    const setText = (id, value) => { const element = document.getElementById(id); if (element) element.textContent = value; };
    setText('cartTotalCount', stats.quantity); setText('cartSubtotal', formatINR(stats.total)); setText('cartTotalAmount', formatINR(stats.total)); setText('cartGrandTotal', formatINR(stats.total)); setText('cartMinimum', formatINR(WHOLESALE_MINIMUM));
    const remaining = Math.max(WHOLESALE_MINIMUM - stats.total, 0);
    setText('cartProgressText', `${formatINR(Math.min(stats.total, WHOLESALE_MINIMUM))} / ${formatINR(WHOLESALE_MINIMUM)}`);
    setText('cartMinimumMessage', stats.total >= WHOLESALE_MINIMUM ? 'Minimum wholesale order reached ✓' : `Minimum wholesale order is ${formatINR(WHOLESALE_MINIMUM)}. Please add ${formatINR(remaining)} more to continue.`);
    const progress = document.getElementById('cartProgress'); if (progress) progress.style.width = `${Math.min(stats.total / WHOLESALE_MINIMUM * 100, 100)}%`;
    const checkout = document.getElementById('checkoutButton'); if (checkout) checkout.disabled = !items.length || stats.total < WHOLESALE_MINIMUM;
    const form = document.getElementById('checkoutForm'); if (form) form.hidden = !items.length;
    updateCartBadge();
}

function validateForm(form) {
    const data = new FormData(form); const name = String(data.get('name') || '').trim(); const phone = String(data.get('phone') || '').replace(/\s/g, ''); const pincode = String(data.get('pincode') || '').trim(); const address = String(data.get('address') || '').trim();
    const errors = [];
    if (!/^[A-Za-z ]{2,60}$/.test(name) || /^(.)\1+$/.test(name.replace(/ /g, ''))) errors.push('Please enter a valid full name.');
    if (!/^[6-9]\d{9}$/.test(phone)) errors.push('Please enter a valid 10-digit Indian mobile number.');
    if (!String(data.get('email') || '').match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errors.push('Please enter a valid email address.');
    if (address.length < 12 || /^(abc|test|xyz)/i.test(address)) errors.push('Please enter a complete delivery address.');
    if (!/^\d{6}$/.test(pincode) || /^([0-9])\1+$/.test(pincode)) errors.push('Please enter a valid 6-digit pincode.');
    if (!String(data.get('city') || '').trim() || !String(data.get('state') || '').trim() || !String(data.get('business') || '').trim()) errors.push('Business name, city, and state are required.');
    if (!form.querySelector('[name="confirmAddress"]').checked) errors.push('Please confirm that your delivery information is correct.');
    const error = document.getElementById('formError'); if (error) { error.textContent = errors.join(' '); error.hidden = !errors.length; }
    return !errors.length;
}

function submitOrder(form) {
    const stats = cartStats(); if (!stats.quantity) { toast('Your cart is empty'); return; }
    if (stats.total < WHOLESALE_MINIMUM) { toast(`Add ${formatINR(WHOLESALE_MINIMUM - stats.total)} more`); return; }
    if (!validateForm(form)) return;
    const data = Object.fromEntries(new FormData(form)); const date = new Date(); const orderId = `ARY-${date.toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const items = cartItems(); const message = ['Hello ARYAN PURSE,', 'Wholesale order request', `Order ID: ${orderId}`, `Name: ${data.name}`, `Mobile: ${data.phone}`, `Business: ${data.business}`, `Email: ${data.email}`, `Delivery: ${data.address}, ${data.city}, ${data.state} - ${data.pincode}`, 'Items:', ...items.map(({ product, quantity }) => `${product.name} x ${quantity} = ${formatINR(product.price * quantity)}`), `Total Items: ${stats.quantity}`, `Total: ${formatINR(stats.total)}`, `Notes: ${data.notes || 'None'}`].join('\n');
    localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify({ orderId, date: date.toLocaleDateString('en-IN'), data, items, total: stats.total, quantity: stats.quantity }));
    const confirmation = document.getElementById('confirmation'); if (confirmation) { confirmation.hidden = false; confirmation.innerHTML = `<h2>Order Request Received ✓</h2><p>Thank you for your wholesale order request.</p><p><strong>Order ID:</strong> ${orderId}<br><strong>Customer:</strong> ${data.name}<br><strong>Total:</strong> ${formatINR(stats.total)}<br><strong>Date:</strong> ${date.toLocaleDateString('en-IN')}<br><strong>Status:</strong> Minimum wholesale order reached</p><a class="btn btn-primary" target="_blank" rel="noopener" href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}">Prepare WhatsApp Order</a>`; }
    form.hidden = true; localStorage.removeItem(CART_STORAGE_KEY); renderCart(); toast('Order details prepared');
}

document.addEventListener('click', event => {
    const target = event.target.closest('[data-product-id], #clearCartButton'); if (!target) return;
    if (target.matches('.add-to-cart')) { addToCart(target.dataset.productId); return; }
    if (target.matches('.remove-button')) { const cart = getCart(); delete cart[target.dataset.productId]; saveCart(cart); renderCart(); toast('Product removed'); return; }
    if (target.matches('.qty-btn')) { const cart = getCart(); const id = target.dataset.productId; cart[id] = Math.max((Number(cart[id]) || 1) + (target.dataset.action === 'increase' ? 1 : -1), 1); saveCart(cart); renderCart(); toast('Cart updated'); return; }
    if (target.id === 'clearCartButton') { localStorage.removeItem(CART_STORAGE_KEY); renderCart(); toast('Cart cleared'); }
});

document.addEventListener('submit', event => { if (event.target.id === 'checkoutForm') { event.preventDefault(); submitOrder(event.target); } });
document.getElementById('checkoutButton')?.addEventListener('click', () => document.getElementById('checkoutForm')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
document.addEventListener('input', event => { if (event.target.closest('#productSearch, #priceSort')) filterProducts(); });
function filterProducts() { const query = (document.getElementById('productSearch')?.value || '').toLowerCase(); const sort = document.getElementById('priceSort')?.value; let products = PRODUCT_CATALOG.filter(product => product.name.toLowerCase().includes(query)); if (sort) products.sort((a, b) => sort === 'low' ? a.price - b.price : b.price - a.price); const grid = document.querySelector('[data-product-grid="all"]'); if (grid) grid.innerHTML = products.map(productCard).join('') || '<p class="empty-state">No products found. Try a different search or clear your filters.</p>'; const count = document.getElementById('productCount'); if (count) count.textContent = `${products.length} products`; }

const hamburger = document.getElementById('hamburger'); const navLinks = document.getElementById('navLinks');
hamburger?.addEventListener('click', () => { navLinks.classList.toggle('active'); hamburger.setAttribute('aria-expanded', navLinks.classList.contains('active')); });
document.querySelectorAll('.nav-links a').forEach(link => link.addEventListener('click', () => navLinks?.classList.remove('active')));
document.getElementById('year')?.replaceChildren(new Date().getFullYear());
renderProducts(); renderCart(); updateCartBadge();
