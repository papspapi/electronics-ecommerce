// Checkout page functionality

async function loadCheckoutSummary() {
    if (!auth.requireLogin()) return;

    try {
        showLoading();
        const data = await api.get('/cart');

        if (data.cartItems.length === 0) {
            alert('Your cart is empty');
            window.location.href = 'products.html';
            return;
        }

        const orderItems = document.getElementById('orderItems');
        orderItems.innerHTML = '';

        data.cartItems.forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'order-item';
            itemDiv.innerHTML = `
                <div>
                    <p><strong>${item.name}</strong></p>
                    <p>Qty: ${item.quantity} × ${formatPrice(item.price)}</p>
                </div>
                <p>${formatPrice(item.subtotal)}</p>
            `;
            orderItems.appendChild(itemDiv);
        });

        document.getElementById('orderTotal').textContent = `$${data.summary.total}`;

        // Pre-fill form with user data
        const user = auth.getUser();
        if (user) {
            document.getElementById('fullName').value = user.name || '';
        }

        hideLoading();
    } catch (error) {
        hideLoading();
        showToast('Failed to load checkout', 'error');
        console.error(error);
    }
}

document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const fullName = document.getElementById('fullName').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;
    const city = document.getElementById('city').value;
    const postalCode = document.getElementById('postalCode').value;
    const paymentMethod = document.querySelector('input[name="payment"]:checked').value;

    const shippingAddress = `${fullName}\n${phone}\n${address}, ${city}${postalCode ? ', ' + postalCode : ''}`;

    const messageEl = document.getElementById('message');

    try {
        showLoading();
        const data = await api.post('/orders', {
            shipping_address: shippingAddress,
            payment_method: paymentMethod
        });

        hideLoading();
        showMessage(messageEl, 'Order placed successfully!', 'success');
        
        setTimeout(() => {
            window.location.href = `orders.html`;
        }, 2000);
    } catch (error) {
        hideLoading();
        showMessage(messageEl, error.message || 'Failed to place order', 'error');
    }
});

document.addEventListener('DOMContentLoaded', () => {
    auth.updateUI();
    loadCheckoutSummary();
});