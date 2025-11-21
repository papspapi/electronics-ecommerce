const statusEl = document.getElementById('status');
const productsEl = document.getElementById('products');

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

function formatPrice(price) {
  return Number(price).toLocaleString(undefined, { style: 'currency', currency: 'USD' });
}

async function fetchProducts() {
  setStatus('Loading products...');
  try {
    const res = await fetch('/api/products');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    renderProducts(data || []);
    setStatus('');
  } catch (err) {
    console.error(err);
    setStatus('Failed to load products. See console for details.');
  }
}

function renderProducts(products) {
  if (!productsEl) return;
  productsEl.innerHTML = '';
  if (!products.length) {
    productsEl.innerHTML = '<div class="col-span-full text-gray-600">No products found.</div>';
    return;
  }

  products.forEach(p => {
    const card = document.createElement('article');
    card.className = 'bg-white rounded-lg shadow p-4 flex flex-col';

    const title = document.createElement('h3');
    title.className = 'text-lg font-medium mb-2';
    title.textContent = p.name || 'Unnamed product';

    const img = document.createElement('div');
    img.className = 'h-40 bg-gray-100 rounded mb-3 flex items-center justify-center overflow-hidden';
    const imgEl = document.createElement('img');
    imgEl.alt = p.name || '';
    imgEl.src = p.image || '/uploads/placeholder.png';
    imgEl.className = 'object-contain h-full w-full';
    img.appendChild(imgEl);

    const desc = document.createElement('p');
    desc.className = 'text-sm text-gray-600 mb-3 flex-1';
    desc.textContent = p.description ? p.description.substring(0, 120) : '';

    const price = document.createElement('div');
    price.className = 'text-indigo-600 font-semibold';
    price.textContent = p.price ? formatPrice(p.price) : '';

    const actions = document.createElement('div');
    actions.className = 'mt-4';
    const btn = document.createElement('button');
    btn.className = 'px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700';
    btn.textContent = 'View';
    actions.appendChild(btn);

    card.appendChild(img);
    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(price);
    card.appendChild(actions);

    productsEl.appendChild(card);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  fetchProducts();
});
