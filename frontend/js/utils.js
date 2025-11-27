// Utility functions
// config.js or at the top of utils.js
const appConfig = {
  currency: 'KSH'
};

// Format price
function formatPrice(price) {
  return `${appConfig.currency} ${parseFloat(price).toFixed(2)}`;
}


  
  // Format date
  function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
  
  // Show loading indicator
  function showLoading() {
    let loader = document.getElementById('loader');
    if (!loader) {
      loader = document.createElement('div');
      loader.id = 'loader';
      loader.className = 'loader';
      loader.innerHTML = '<div class="spinner"></div>';
      document.body.appendChild(loader);
    }
    loader.style.display = 'flex';
  }
  
  // Hide loading indicator
  function hideLoading() {
    const loader = document.getElementById('loader');
    if (loader) {
      loader.style.display = 'none';
    }
  }
  
  // Show message
  function showMessage(element, message, type = 'info') {
    element.textContent = message;
    element.className = `message message-${type}`;
    element.style.display = 'block';
  }
  
  // Hide message
  function hideMessage(element) {
    element.style.display = 'none';
  }
  
  // Show toast notification
  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
  
    setTimeout(() => {
      toast.classList.add('show');
    }, 100);
  
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
  
// Create product card
function createProductCard(product) {
  const card = document.createElement('div');
  card.className = 'product-card';
  
  const imageUrl = product.image_url 
    ? `http://localhost:3000${product.image_url}` 
    : '/images/placeholder.jpg';
  
  card.innerHTML = `
    <img src="${imageUrl}" alt="${product.name}" onerror="this.src='/images/placeholder.jpg'">
    <div class="product-info">
      <h3>${product.name}</h3>
      <p class="product-brand">${product.brand || ''}</p>
      <p class="product-price">${formatPrice(product.price)}</p>
      <div class="product-actions">
        <a href="product-detail.html?id=${product.id}" class="btn btn-secondary">View Details</a>
        <button onclick="addToCart(${product.id})" class="btn btn-primary">Add to Cart</button>
      </div>
    </div>
  `;
  
  return card;
}
// Render a list of products into a container
function renderProducts(products, container) {
  container.innerHTML = ''; // clear previous content
  if (!products || products.length === 0) {
    container.innerHTML = '<p>No products found.</p>';
    return;
  }

  products.forEach(product => {
    const card = createProductCard(product);
    container.appendChild(card);
  });
}

// Load shared header into any page
function loadHeader() {
  fetch('header.html')
    .then(response => response.text())
    .then(data => {
      document.getElementById('header').innerHTML = data;
    })
    .catch(error => console.error('Error loading header:', error));
}

// Run when page loads
document.addEventListener('DOMContentLoaded', loadHeader);

  // Add to cart function
async function addToCart(productId, quantity = 1) {
  if (!auth.isLoggedIn()) {
    showToast('Please login to add items to cart', 'error');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1500);
    return;
  }

  try {
    await api.post('/cart', { product_id: productId, quantity });
    showToast('Product added to cart!', 'success');

    // ✅ Always refresh cart count from backend
    await auth.updateCartCount();
  } catch (error) {
    showToast(error.message || 'Failed to add to cart', 'error');
  }
}

  
  // Get URL parameter
  function getUrlParameter(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
  }