// Cart page functionality

async function loadCart() {
    if (!auth.requireLogin()) return;

    try {
        showLoading();
        const data = await api.get('/cart');

        const emptyCart = document.getElementById('emptyCart');
        const cartContent = document.getElementById('cartContent');
        const cartItems = document.getElementById('cartItems');

        if (data.cartItems.length === 0) {
            emptyCart.style.display = 'block';
            cartContent.style.display = 'none';
        } else {
            emptyCart.style.display = 'none';
            cartContent.style.display = 'flex';

            cartItems.innerHTML = '';
            data.cartItems.forEach(item => {
                const cartItem = createCartItem(item);
                cartItems.appendChild(cartItem);
            });

            document.getElementById('itemCount').textContent = data.summary.itemCount;
            document.getElementById('cartTotal').textContent = `$${data.summary.total}`;
        }

        hideLoading();
    } catch (error) {
        hideLoading();
        showToast('Failed to load cart', 'error');
        console.error(error);
    }
}

function createCartItem(item) {
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.id = `cart-item-${item.id}`;

    div.innerHTML = `
        <img src="${item.image_url}" alt="${item.name}" onerror="this.src='assets/images/placeholder.jpg'">
        <div class="cart-item-info">
            <h3>${item.name}</h3>
            <p class="cart-item-price">${formatPrice(item.price)}</p>
        </div>
        <div class="cart-item-quantity">
            <button onclick="updateCartQuantity(${item.id}, ${item.quantity - 1})">-</button>
            <input type="number" value="${item.quantity}" min="1" max="${item.stock_quantity}" 
                   onchange="updateCartQuantity(${item.id}, this.value)">
            <button onclick="updateCartQuantity(${item.id}, ${item.quantity + 1})">+</button>
        </div>
        <div class="cart-item-subtotal">
            <p>${formatPrice(item.subtotal)}</p>
        </div>
        <button onclick="removeFromCart(${item.id})" class="btn-remove">Remove</button>
    `;

    return div;
}

async function updateCartQuantity(cartItemId, newQuantity) {
    if (newQuantity < 1) return;

    try {
        showLoading();
        await api.put(`/cart/${cartItemId}`, { quantity: parseInt(newQuantity) });
        await loadCart();
        auth.updateCartCount();
        showToast('Cart updated', 'success');
    } catch (error) {
        hideLoading();
        showToast(error.message || 'Failed to update cart', 'error');
    }
}

async function removeFromCart(cartItemId) {
    if (!confirm('Remove this item from cart?')) return;

    try {
        showLoading();
        await api.delete(`/cart/${cartItemId}`);
        await loadCart();
        auth.updateCartCount();
        showToast('Item removed', 'success');
    } catch (error) {
        hideLoading();
        showToast('Failed to remove item', 'error');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    auth.updateUI();
    loadCart();
});