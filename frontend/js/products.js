// Products page functionality

let currentPage = 1;
let currentFilters = {};

// Load categories for filter
async function loadCategories() {
  try {
    const data = await api.get('/categories');
    const select = document.getElementById('categoryFilter');
    
    data.categories.forEach(cat => {
      const option = document.createElement('option');
      option.value = cat.id;
      option.textContent = cat.name;
      select.appendChild(option);
    });

    // Check if category is in URL
    const categoryId = getUrlParameter('category');
    if (categoryId) {
      select.value = categoryId;
      applyFilters();
    }
  } catch (error) {
    console.error('Error loading categories:', error);
  }
}

// Load products with filters
async function loadProducts(page = 1) {
  try {
    showLoading();
    
    const params = new URLSearchParams({
      page,
      limit: 12,
      ...currentFilters
    });

    const data = await api.get(`/products?${params}`);
    
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = '';

    if (data.products.length === 0) {
      grid.innerHTML = '<p class="no-results">No products found</p>';
    } else {
      data.products.forEach(product => {
        const card = createProductCard(product);
        grid.appendChild(card);
      });
    }

    // Update count
    document.getElementById('productCount').textContent = 
      `Showing ${data.products.length} of ${data.pagination.total} products`;

    // Update pagination
    renderPagination(data.pagination);

    hideLoading();
  } catch (error) {
    hideLoading();
    console.error('Error loading products:', error);
    showToast('Failed to load products', 'error');
  }
}

// Apply filters
function applyFilters() {
  currentFilters = {};
  currentPage = 1;

  const category = document.getElementById('categoryFilter').value;
  const search = document.getElementById('searchInput').value;
  const minPrice = document.getElementById('minPrice').value;
  const maxPrice = document.getElementById('maxPrice').value;

  if (category) currentFilters.category = category;
  if (search) currentFilters.search = search;
  if (minPrice) currentFilters.minPrice = minPrice;
  if (maxPrice) currentFilters.maxPrice = maxPrice;

  loadProducts(1);
}

// Clear filters
function clearFilters() {
  document.getElementById('categoryFilter').value = '';
  document.getElementById('searchInput').value = '';
  document.getElementById('minPrice').value = '';
  document.getElementById('maxPrice').value = '';
  
  currentFilters = {};
  currentPage = 1;
  
  loadProducts(1);
}

// Render pagination
function renderPagination(pagination) {
  const container = document.getElementById('pagination');
  container.innerHTML = '';

  if (pagination.pages <= 1) return;

  for (let i = 1; i <= pagination.pages; i++) {
    const btn = document.createElement('button');
    btn.textContent = i;
    btn.className = i === pagination.page ? 'btn btn-primary' : 'btn btn-secondary';
    btn.onclick = () => {
      currentPage = i;
      loadProducts(i);
      window.scrollTo(0, 0);
    };
    container.appendChild(btn);
  }
}

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
  auth.updateUI();
  loadCategories();
  loadProducts(1);

  // Search on Enter key
  document.getElementById('searchInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      applyFilters();
    }
  });
});