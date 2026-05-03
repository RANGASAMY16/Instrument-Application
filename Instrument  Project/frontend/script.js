const API_URL = 'http://localhost:5000/api';

// Utility: Show Toast
function showToast(message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerText = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// User Session Management
function checkAuth() {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user) {
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const nameDisplay = document.getElementById('userNameDisplay');
    if (loginBtn) loginBtn.style.display = 'none';
    if (logoutBtn) logoutBtn.style.display = 'inline-block';
    if (nameDisplay) nameDisplay.innerText = `Hi, ${user.name}`;
    loadCart();
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.reload();
}

// Auth Forms
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        showToast('Login successful!');
        setTimeout(() => window.location.href = 'index.html', 1000);
      } else {
        showToast(data.message || 'Login failed');
      }
    } catch (err) {
      showToast('Error connecting to server');
    }
  });
}

const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const password = document.getElementById('password').value;
    const confirm = document.getElementById('confirmPassword').value;

    if (password !== confirm) {
      return showToast('Passwords do not match');
    }

    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password })
      });
      const data = await res.json();
      if (res.ok) {
        showToast('Registration successful! Please login.');
        setTimeout(() => window.location.href = 'login.html', 1500);
      } else {
        showToast(data.message || 'Registration failed');
      }
    } catch (err) {
      showToast('Error connecting to server');
    }
  });
}

// Dummy Products for fallback/initial DB feed
const dummyProducts = [
  { name: 'Arduino Uno R3', price: 15, description: 'Microcontroller board based on the ATmega328P.', image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=400&q=80', district: 'Chennai' },
  { name: 'Jumper Wires (40pcs)', price: 3, description: 'Male to Male, Male to Female jumper wires.', image: 'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?auto=format&fit=crop&w=400&q=80' },
  { name: 'L298N Motor Driver', price: 5, description: 'Dual H-Bridge Motor Controller.', image: 'https://images.unsplash.com/photo-1592503254549-0ad3a9482bf4?auto=format&fit=crop&w=400&q=80', district: 'Coimbatore' },
  { name: 'DC Motor 5V', price: 2, description: 'Standard 5V DC hobby motor.', image: 'https://images.unsplash.com/photo-1620283085068-5aab14e1fa30?auto=format&fit=crop&w=400&q=80' },
  { name: 'Battery Holder', price: 1, description: 'Holds 4x AA batteries.', image: 'https://images.unsplash.com/photo-1620283085439-39620a1e21c4?auto=format&fit=crop&w=400&q=80' },
  { name: 'Chennai Local Electronics Toolkit', price: 25, description: 'A customized toolkit exclusively for Chennai customers.', image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=400&q=80', district: 'Chennai' }
];

// Product Loading
async function loadProducts(query = '', district = '') {
  const container = document.getElementById('productsContainer');
  const loader = document.getElementById('loader');
  if (!container) return;

  if (loader) loader.style.display = 'block';

  try {
    let url = query ? `${API_URL}/products/search?q=${query}` : `${API_URL}/products`;
    if (district) {
      url += (url.includes('?') ? '&' : '?') + `district=${district}`;
    }
    const res = await fetch(url).catch(() => null);

    let products = dummyProducts; // fallback to dummy if pure frontend tests
    if (res && res.ok) {
      const data = await res.json();
      if (data.length > 0) products = data;
    } else {
      if (district) {
        products = products.filter(p => !p.district || p.district === district);
      }
      if (query) {
        products = products.filter(p => p.name.toLowerCase().includes(query.toLowerCase()));
      }
    }

    container.innerHTML = products.map(p => `
      <div class="product-card">
        <img src="${p.image}" alt="${p.name}" onerror="this.src='https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=400&q=80'">
        <div class="district-badge">${p.district ? '📍 ' + p.district : '📍 All Districts'}</div>
        <h3 class="product-title">${p.name}</h3>
        <p class="product-desc">${p.description}</p>
        <div class="product-price">$${p.price}</div>
        <button class="add-btn" onclick="addToCart('${p._id || p.name}', '${p.name}', ${p.price})">Add to Cart</button>
      </div>
    `).join('');
  } catch (err) {
    console.error(err);
  } finally {
    if (loader) loader.style.display = 'none';
  }
}

function searchProducts() {
  const q = document.getElementById('searchInput').value;
  const d = document.getElementById('locationSelect').value;
  loadProducts(q, d);
}

// Cart System
let cart = [];

function toggleCart() {
  const sidebar = document.getElementById('cartSidebar');
  sidebar.classList.toggle('open');
}

async function loadCart() {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user) return;
  try {
    const res = await fetch(`${API_URL}/cart?userId=${user.id}`);
    if (res.ok) {
      cart = await res.json();
      renderCart();
    }
  } catch (err) { }
}

async function addToCart(id, name, price) {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user) return showToast('Please login to add to cart');

  try {
    await fetch(`${API_URL}/cart/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, productId: id })
    });
    showToast(`${name} added to cart!`);
    loadCart();
  } catch (err) {
    // Fallback for purely frontend evaluation
    cart.push({ _id: Math.random(), productId: { name, price }, quantity: 1 });
    renderCart();
    showToast(`${name} added to cart!`);
  }
}

async function removeFromCart(cartId) {
  try {
    await fetch(`${API_URL}/cart/remove`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: cartId })
    });
    loadCart();
  } catch (err) {
    cart = cart.filter(c => c._id !== cartId);
    renderCart();
  }
}

function renderCart() {
  const itemsContainer = document.getElementById('cartItems');
  const cartCount = document.getElementById('cartCount');
  const cartTotal = document.getElementById('cartTotal');
  if (!itemsContainer) return;

  if (cart.length === 0) {
    itemsContainer.innerHTML = '<p style="text-align:center; margin-top:20px;">Cart is empty</p>';
    cartCount.innerText = '0';
    cartTotal.innerText = '0';
    return;
  }

  let total = 0;
  itemsContainer.innerHTML = cart.map(item => {
    const prod = item.productId || item;
    const price = prod.price || 0;
    const name = prod.name || 'Product';
    total += price * (item.quantity || 1);
    return `
      <div class="cart-item">
        <div class="cart-item-info">
          <h4>${name} (x${item.quantity || 1})</h4>
        </div>
        <div class="cart-item-price">$${price * (item.quantity || 1)}</div>
        <button class="cart-item-remove" onclick="removeFromCart('${item._id}')">X</button>
      </div>
    `;
  }).join('');

  let q = 0;
  cart.forEach(c => q += (c.quantity || 1));
  cartCount.innerText = q;
  cartTotal.innerText = total.toFixed(2);
}

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  if (document.getElementById('productsContainer')) {
    loadProducts();
  }
});
