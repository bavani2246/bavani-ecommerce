const API = 'http://localhost:5002/api';
let token = localStorage.getItem('token') || '';
let cart = [];

// --- PAGE NAVIGATION ---
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
  document.getElementById(id).style.display = 'block';
  if (id === 'page-products') loadProducts();
  if (id === 'page-cart') renderCart();
  if (id === 'page-orders') loadOrders();
}

// --- AUTH ---
async function register() {
  const username = document.getElementById('reg-username').value;
  const password = document.getElementById('reg-password').value;
  const res = await fetch(`${API}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();
  if (res.ok) { alert('Registered! Please login.'); showPage('page-login'); }
  else alert(data.error);
}

async function login() {
  const username = document.getElementById('login-username').value;
  const password = document.getElementById('login-password').value;
  const res = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();
  if (res.ok) {
    token = data.token;
    localStorage.setItem('token', token);
    document.getElementById('nav-username').textContent = `👤 ${data.username}`;
    document.getElementById('btn-logout').style.display = 'inline-block';
    showPage('page-products');
  } else alert(data.error);
}

function logout() {
  token = '';
  localStorage.removeItem('token');
  document.getElementById('nav-username').textContent = '';
  document.getElementById('btn-logout').style.display = 'none';
  showPage('page-login');
}

// --- PRODUCTS ---
async function loadProducts() {
  const res = await fetch(`${API}/products`);
  const products = await res.json();
  const grid = document.getElementById('product-list');
  if (!products.length) {
    grid.innerHTML = '<p>No products yet.</p>';
    return;
  }
  grid.innerHTML = products.map(p => `
    <div class="product-card">
      <h3>${p.name}</h3>
      <p>${p.description || ''}</p>
      <div class="price">₹${p.price}</div>
      <p>Stock: ${p.stock}</p>
      <button onclick="addToCart('${p._id}', '${p.name}', ${p.price})">Add to Cart</button>
    </div>
  `).join('');
}

// --- CART ---
function addToCart(id, name, price) {
  const existing = cart.find(i => i.id === id);
  if (existing) existing.quantity++;
  else cart.push({ id, name, price, quantity: 1 });
  document.getElementById('cart-count').textContent = cart.reduce((a, i) => a + i.quantity, 0);
  alert(`${name} added to cart!`);
}

function renderCart() {
  const el = document.getElementById('cart-items');
  if (!cart.length) { el.innerHTML = '<p>Your cart is empty.</p>'; return; }
  el.innerHTML = cart.map(i => `
    <div class="cart-item">
      <span>${i.name} x${i.quantity}</span>
      <span>₹${i.price * i.quantity}</span>
    </div>
  `).join('');
  const total = cart.reduce((a, i) => a + i.price * i.quantity, 0);
  document.getElementById('cart-total').textContent = `Total: ₹${total}`;
}

// --- CHECKOUT ---
async function checkout() {
  if (!token) { alert('Please login first!'); showPage('page-login'); return; }
  if (!cart.length) { alert('Cart is empty!'); return; }
  const total = cart.reduce((a, i) => a + i.price * i.quantity, 0);
  const res = await fetch(`${API}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': token },
    body: JSON.stringify({
      items: cart.map(i => ({ product: i.id, quantity: i.quantity, price: i.price })),
      total
    })
  });
  if (res.ok) {
    alert('Order placed successfully!');
    cart = [];
    document.getElementById('cart-count').textContent = 0;
    showPage('page-orders');
  } else alert('Order failed. Please try again.');
}

// --- ORDERS ---
async function loadOrders() {
  if (!token) return;
  const res = await fetch(`${API}/orders`, {
    headers: { 'Authorization': token }
  });
  const orders = await res.json();
  const el = document.getElementById('order-list');
  if (!orders.length) { el.innerHTML = '<p>No orders yet.</p>'; return; }
  el.innerHTML = orders.map(o => `
    <div class="order-card">
      <h4>Order #${o._id.slice(-6)}</h4>
      <p>Total: ₹${o.total}</p>
      <p>Status: <span class="status ${o.status}">${o.status}</span></p>
      <p>Date: ${new Date(o.createdAt).toLocaleDateString()}</p>
    </div>
  `).join('');
}

// --- INIT ---
window.onload = () => {
  if (token) {
    document.getElementById('btn-logout').style.display = 'inline-block';
    showPage('page-products');
  } else {
    showPage('page-login');
  }
};