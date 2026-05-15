/* ================================================
   VERDANT ROOTS — script.js
   Features:
   - Responsive navbar (hamburger)
   - Sticky nav highlight on scroll
   - Add to Cart (localStorage)
   - View Cart modal
   - Newsletter subscribe (localStorage)
   - Gallery filter
   - Customer Feedback form (localStorage)
   - Custom Order form (sessionStorage)
   - Session cart display on Custom Orders page
   ================================================ */

// ---- NAVBAR ----
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

if (hamburger) {
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', navLinks.classList.contains('open'));
  });
}

// Sticky nav shrink on scroll
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (navbar) {
    navbar.style.boxShadow = window.scrollY > 20
      ? '0 4px 20px rgba(0,0,0,.25)'
      : '0 2px 12px rgba(0,0,0,.15)';
  }
});


// ============================================================
// CART (localStorage — persists across pages/sessions)
// ============================================================

function getCart() {
  return JSON.parse(localStorage.getItem('vr_cart') || '[]');
}

function saveCart(cart) {
  localStorage.setItem('vr_cart', JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const cart = getCart();
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll('#cartCount').forEach(el => el.textContent = total);
}

function addToCart(name, price) {
  const cart = getCart();
  const existing = cart.find(i => i.name === name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name, price, qty: 1 });
  }
  saveCart(cart);

  // Show notification
  const notif = document.getElementById('cartNotif');
  if (notif) {
    notif.textContent = `✅ "${name}" added to cart!`;
    setTimeout(() => { notif.textContent = ''; }, 3000);
  }

  // Also save to sessionStorage for current browsing session
  const sessionCart = JSON.parse(sessionStorage.getItem('vr_session_cart') || '[]');
  const sExisting = sessionCart.find(i => i.name === name);
  if (sExisting) {
    sExisting.qty += 1;
  } else {
    sessionCart.push({ name, price, qty: 1 });
  }
  sessionStorage.setItem('vr_session_cart', JSON.stringify(sessionCart));
}

function viewCart() {
  const cart = getCart();
  const modal = document.getElementById('cartModal');
  const itemsEl = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');

  if (!modal) return;

  if (cart.length === 0) {
    itemsEl.innerHTML = '<p class="empty-cart">Your cart is empty. Browse our <a href="gallery.html">gallery</a> to add plants!</p>';
    totalEl.textContent = '';
  } else {
    itemsEl.innerHTML = cart.map(item =>
      `<div class="cart-item">
        <span>${item.name} × ${item.qty}</span>
        <span>$${(item.price * item.qty).toFixed(2)}</span>
      </div>`
    ).join('');
    const total = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
    totalEl.textContent = `Total: $${total.toFixed(2)}`;
  }

  modal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  const modal = document.getElementById('cartModal');
  if (modal) modal.style.display = 'none';
  document.body.style.overflow = '';
}

// Close modal on overlay click
document.addEventListener('click', (e) => {
  const modal = document.getElementById('cartModal');
  if (modal && e.target === modal) closeCart();
});

// Close modal with Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeCart();
});

// Initialize cart count on page load
updateCartCount();


// ============================================================
// NEWSLETTER SUBSCRIBE (localStorage)
// ============================================================

function handleSubscribe(e) {
  e.preventDefault();
  const emailInput = document.getElementById('subEmail');
  const msgEl = document.getElementById('subMsg');
  const email = emailInput ? emailInput.value.trim() : '';

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    if (msgEl) msgEl.textContent = '⚠️ Please enter a valid email address.';
    return;
  }

  // Store in localStorage
  const subs = JSON.parse(localStorage.getItem('vr_subscribers') || '[]');
  if (subs.includes(email)) {
    if (msgEl) msgEl.textContent = '💚 You\'re already subscribed!';
  } else {
    subs.push(email);
    localStorage.setItem('vr_subscribers', JSON.stringify(subs));
    if (msgEl) msgEl.textContent = '🌿 Thanks for subscribing! Welcome to the Verdant Roots family.';
    emailInput.value = '';
  }
}


// ============================================================
// GALLERY FILTER
// ============================================================

function filterGallery(category, btn) {
  // Update active button
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  // Show/hide cards
  document.querySelectorAll('.gallery-card').forEach(card => {
    if (category === 'all' || card.dataset.category === category) {
      card.classList.remove('hidden');
    } else {
      card.classList.add('hidden');
    }
  });
}


// ============================================================
// CUSTOMER FEEDBACK (localStorage)
// ============================================================

function handleFeedback(e) {
  e.preventDefault();
  const name    = document.getElementById('fbName')?.value.trim();
  const email   = document.getElementById('fbEmail')?.value.trim();
  const rating  = document.getElementById('fbRating')?.value;
  const comment = document.getElementById('fbComment')?.value.trim();
  const msgEl   = document.getElementById('fbMsg');

  if (!name || !email || !rating || !comment) {
    if (msgEl) msgEl.textContent = '⚠️ Please fill in all required fields.';
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    if (msgEl) msgEl.textContent = '⚠️ Please enter a valid email address.';
    return;
  }

  const reviews = JSON.parse(localStorage.getItem('vr_feedback') || '[]');
  const newReview = {
    name,
    email,
    rating,
    comment,
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  };
  reviews.unshift(newReview);
  localStorage.setItem('vr_feedback', JSON.stringify(reviews));

  if (msgEl) msgEl.textContent = '✅ Thank you for your feedback!';
  document.getElementById('feedbackForm').reset();

  renderFeedback();
}

function renderFeedback() {
  const itemsEl = document.getElementById('feedbackItems');
  if (!itemsEl) return;

  const reviews = JSON.parse(localStorage.getItem('vr_feedback') || '[]');
  if (reviews.length === 0) {
    itemsEl.innerHTML = '<p style="color:var(--text-mid);font-size:.9rem;">No reviews yet. Be the first!</p>';
    return;
  }

  const stars = { '5':'⭐⭐⭐⭐⭐', '4':'⭐⭐⭐⭐', '3':'⭐⭐⭐', '2':'⭐⭐', '1':'⭐' };
  itemsEl.innerHTML = reviews.slice(0, 5).map(r =>
    `<div class="feedback-item">
      <div class="fb-name">${escapeHtml(r.name)} <span style="color:var(--text-mid);font-weight:400;font-size:.8rem;">· ${r.date}</span></div>
      <div class="fb-rating">${stars[r.rating] || ''}</div>
      <div class="fb-comment">${escapeHtml(r.comment)}</div>
    </div>`
  ).join('');
}

// Render feedback on page load (About page)
renderFeedback();


// ============================================================
// CUSTOM ORDER FORM (sessionStorage)
// ============================================================

function handleCustomOrder(e) {
  e.preventDefault();
  const first   = document.getElementById('coFirst')?.value.trim();
  const last    = document.getElementById('coLast')?.value.trim();
  const email   = document.getElementById('coEmail')?.value.trim();
  const type    = document.getElementById('coType')?.value;
  const date    = document.getElementById('coDate')?.value;
  const details = document.getElementById('coDetails')?.value.trim();
  const msgEl   = document.getElementById('coMsg');

  if (!first || !last || !email || !type || !date || !details) {
    if (msgEl) msgEl.textContent = '⚠️ Please fill in all required fields.';
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    if (msgEl) msgEl.textContent = '⚠️ Please enter a valid email address.';
    return;
  }

  // Save order to sessionStorage (session-only data)
  const order = {
    name: `${first} ${last}`,
    email,
    type,
    date,
    budget: document.getElementById('coBudget')?.value || 'not specified',
    details,
    delivery: document.getElementById('coDelivery')?.checked,
    submittedAt: new Date().toISOString()
  };
  sessionStorage.setItem('vr_custom_order', JSON.stringify(order));

  if (msgEl) {
    msgEl.textContent = `✅ Order received, ${first}! We'll email you at ${email} within 24 hours.`;
  }
  document.getElementById('customOrderForm').reset();
}


// ============================================================
// SESSION CART DISPLAY (Custom Orders page)
// ============================================================

function renderSessionCart() {
  const container = document.getElementById('sessionCartItems');
  if (!container) return;

  const cart = JSON.parse(sessionStorage.getItem('vr_session_cart') || '[]');
  if (cart.length === 0) {
    container.innerHTML = '<p style="color:var(--text-mid);font-size:.9rem;padding:.5rem 0;">No items added during this session. <a href="gallery.html">Browse the gallery</a>.</p>';
    return;
  }

  const total = cart.reduce((s, i) => s + (i.price * i.qty), 0);
  container.innerHTML =
    cart.map(i =>
      `<div class="cart-item">
        <span>${i.name} × ${i.qty}</span>
        <span>$${(i.price * i.qty).toFixed(2)}</span>
      </div>`
    ).join('') +
    `<div class="cart-total" style="margin-top:.8rem;">Session Total: $${total.toFixed(2)}</div>`;
}

function clearSessionCart() {
  sessionStorage.removeItem('vr_session_cart');
  renderSessionCart();
}

renderSessionCart();


// ============================================================
// UTILITY
// ============================================================

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
