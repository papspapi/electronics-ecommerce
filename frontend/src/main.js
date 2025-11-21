const statusEl = document.getElementById('status');
const productsEl = document.getElementById('products');
const searchEl = document.getElementById('search');
const categorySelect = document.getElementById('categorySelect');
const sortSelect = document.getElementById('sortSelect');
const loadMoreBtn = document.getElementById('loadMore');
const cartBtn = document.getElementById('cartBtn');
const cartCountEl = document.getElementById('cartCount');
const cartDrawer = document.getElementById('cartDrawer');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const closeCartBtn = document.getElementById('closeCart');
const checkoutBtn = document.getElementById('checkoutBtn');
const productModal = document.getElementById('productModal');
const modalClose = document.getElementById('modalClose');
const modalContent = document.getElementById('modalContent');

let products = [];
let categories = [];
let page = 1;
const pageSize = 12;

function setStatus(text) {
  if (statusEl) statusEl.textContent = text || '';
}

function formatPrice(price) {
  return Number(price).toLocaleString(undefined, { style: 'currency', currency: 'USD' });
}

function getCart() {
  try {
    return JSON.parse(localStorage.getItem('cart') || '[]');
  } catch { return []; }
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartUI();
}

function updateCartUI() {
  const cart = getCart();
  cartCountEl.textContent = cart.reduce((s, i) => s + i.qty, 0) || 0;
  cartItemsEl.innerHTML = '';
  let total = 0;
  cart.forEach(item => {
    total += (Number(item.price) || 0) * item.qty;
    const row = document.createElement('div');
    row.className = 'flex items-center justify-between';
    row.innerHTML = `
      <div class="flex items-center space-x-3">
        <img src="${item.image || '/uploads/placeholder.png'}" class="w-12 h-12 object-contain bg-gray-100 rounded"/>
        <div>
          <div class="font-medium">${item.name}</div>
          <div class="text-sm text-gray-500">${formatPrice(item.price)}</div>
        </div>
      </div>
      <div class="flex items-center space-x-2">
        <button data-id="${item.id}" class="decrease text-gray-500">-</button>
        <span class="w-6 text-center">${item.qty}</span>
        <button data-id="${item.id}" class="increase text-gray-500">+</button>
      </div>
    `;
    cartItemsEl.appendChild(row);
  });
  cartTotalEl.textContent = formatPrice(total);

  // attach handlers
  cartItemsEl.querySelectorAll('.increase').forEach(btn => btn.addEventListener('click', (e)=>{
    const id = e.target.dataset.id; const cart = getCart(); const it = cart.find(x=>x.id==id); if (it) { it.qty++; saveCart(cart); }
  }));
  cartItemsEl.querySelectorAll('.decrease').forEach(btn => btn.addEventListener('click', (e)=>{
    const id = e.target.dataset.id; let cart = getCart(); const it = cart.find(x=>x.id==id); if (it) { it.qty = Math.max(1, it.qty-1); cart = cart.filter(x=>x.qty>0); saveCart(cart); }
  }));
}

async function fetchCategories() {
  try {
    const res = await fetch('/api/categories');
    if (!res.ok) return [];
    const data = await res.json();
    categories = data || [];
    renderCategories();
    return categories;
  } catch (e) { console.warn(e); return []; }
}

function renderCategories() {
  if (!categorySelect) return;
  categorySelect.innerHTML = '<option value="">All categories</option>' + (categories.map(c=>`<option value="${c.id}">${c.name}</option>`).join(''));
}

async function fetchProducts(opts = {}) {
  setStatus('Loading products...');
  try {
    const res = await fetch(`/api/products?page=${page}&limit=${pageSize}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    // backend may return array or {rows: [], total}
    const list = Array.isArray(data) ? data : (data.rows || []);
    products = products.concat(list);
    renderProducts(products);
    setStatus('');
  } catch (err) {
    console.error(err);
    setStatus('Failed to load products.');
  }
}

function openProductModal(product) {
  if (!productModal) return;
  modalContent.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="bg-gray-100 p-4 flex items-center justify-center">
        <img src="${product.image || '/uploads/placeholder.png'}" alt="${product.name}" class="object-contain max-h-80" />
      </div>
      <div>
        <h2 class="text-2xl font-semibold mb-2">${product.name}</h2>
        <div class="text-indigo-600 text-xl font-bold mb-4">${formatPrice(product.price || 0)}</div>
        <p class="text-sm text-gray-700 mb-4">${product.description || 'No description'}</p>
        <div class="flex items-center space-x-3">
          <button id="addToCartModal" class="px-4 py-2 bg-indigo-600 text-white rounded">Add to cart</button>
        </div>
      </div>
    </div>
  `;
  productModal.classList.remove('hidden');
  productModal.classList.add('flex');

  document.getElementById('addToCartModal').addEventListener('click', ()=>{
    addToCart(product,1);
    productModal.classList.add('hidden');
    productModal.classList.remove('flex');
  });
}

function closeProductModal() {
  productModal.classList.add('hidden');
  productModal.classList.remove('flex');
}

function renderProducts(list) {
  if (!productsEl) return;
  productsEl.innerHTML = '';
  if (!list.length) {
    productsEl.innerHTML = '<div class="col-span-full text-gray-600">No products found.</div>';
    return;
  }

  list.forEach(p => {
    const card = document.createElement('article');
    card.className = 'bg-white rounded-lg shadow p-4 flex flex-col';

    card.innerHTML = `
      <div class="h-48 bg-gray-50 rounded mb-3 flex items-center justify-center overflow-hidden">
        <img src="${p.image || '/uploads/placeholder.png'}" alt="${p.name}" class="object-contain h-full w-full" />
      </div>
      <h3 class="text-lg font-medium mb-1">${p.name}</h3>
      <p class="text-sm text-gray-600 flex-1 mb-2">${(p.description||'').substring(0,120)}</p>
      <div class="flex items-center justify-between mt-2">
        <div class="text-indigo-600 font-semibold">${formatPrice(p.price||0)}</div>
        <div class="flex items-center space-x-2">
          <button class="viewBtn px-3 py-1 bg-gray-200 rounded">View</button>
          <button class="addBtn px-3 py-1 bg-indigo-600 text-white rounded">Add</button>
        </div>
      </div>
    `;

    // attach handlers
    card.querySelector('.viewBtn').addEventListener('click', ()=>openProductModal(p));
    card.querySelector('.addBtn').addEventListener('click', ()=>addToCart(p,1));

    productsEl.appendChild(card);
  });
}

function addToCart(product, qty=1) {
  const cart = getCart();
  const existing = cart.find(i => i.id == product.id);
  if (existing) existing.qty += qty; else cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty });
  saveCart(cart);
  // briefly show cart
  openCart();
}

function openCart() { cartDrawer.style.transform = 'translateX(0)'; }
function closeCart() { cartDrawer.style.transform = 'translateX(100%)'; }

// events
if (searchEl) {
  let t;
  searchEl.addEventListener('input', (e)=>{
    clearTimeout(t); t = setTimeout(()=>{
      const q = e.target.value.toLowerCase();
      const filtered = products.filter(p=> (p.name||'').toLowerCase().includes(q) || (p.description||'').toLowerCase().includes(q));
      renderProducts(filtered);
    }, 300);
  });
}

if (categorySelect) categorySelect.addEventListener('change', (e)=>{
  const cid = e.target.value;
  const filtered = cid ? products.filter(p=>String(p.categoryId)===String(cid) || String(p.category_id)===String(cid)) : products;
  renderProducts(filtered);
});

if (sortSelect) sortSelect.addEventListener('change', (e)=>{
  const val = e.target.value;
  const copy = [...products];
  if (val==='price_asc') copy.sort((a,b)=> (a.price||0)-(b.price||0));
  else if (val==='price_desc') copy.sort((a,b)=> (b.price||0)-(a.price||0));
  else copy.sort((a,b)=> (new Date(b.created_at||b.createdAt||0)) - (new Date(a.created_at||a.createdAt||0)));
  renderProducts(copy);
});

if (loadMoreBtn) loadMoreBtn.addEventListener('click', ()=>{ page++; fetchProducts(); });
if (cartBtn) cartBtn.addEventListener('click', openCart);
if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
if (checkoutBtn) checkoutBtn.addEventListener('click', ()=>{ alert('Checkout not implemented in demo'); });
if (modalClose) modalClose.addEventListener('click', closeProductModal);
if (productModal) productModal.addEventListener('click', (e)=>{ if (e.target===productModal) closeProductModal(); });

// init
document.addEventListener('DOMContentLoaded', async ()=>{
  updateCartUI();
  await fetchCategories();
  await fetchProducts();
});

