const db = require('../config/db');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// Create order (checkout)
exports.createOrder = async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();

    const { shipping_address, payment_method } = req.body;

    if (!shipping_address) {
      return res.status(400).json({ message: 'Shipping address is required' });
    }

    // Get cart items using model
    const cartItems = await Order.getCartItemsForOrder(req.user.id);

    if (cartItems.length === 0) {
      await connection.rollback();
      return res.status(400).json({ message: 'Cart is empty' });
    }

    // Check stock availability
    for (const item of cartItems) {
      if (item.stock_quantity < item.quantity) {
        await connection.rollback();
        return res.status(400).json({ 
          message: `Insufficient stock for product ID ${item.product_id}` 
        });
      }
    }

    // Calculate total
    const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Create order
    const orderId = await Order.create({
      user_id: req.user.id,
      total_amount: total,
      shipping_address,
      payment_method,
      status: 'pending'
    });

    // Create order items and update stock
    for (const item of cartItems) {
      await Order.addOrderItem({
        order_id: orderId,
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price
      });

      await Product.updateStock(item.product_id, item.quantity);
    }

    // Clear cart
    await Cart.clearCart(req.user.id);

    await connection.commit();

    res.status(201).json({
      message: 'Order placed successfully',
      order: {
        id: orderId,
        total_amount: total,
        status: 'pending'
      }
    });
  } catch (error) {
    await connection.rollback();
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  } finally {
    connection.release();
  }
};

// Get user's orders
exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.findByUserId(req.user.id);

    res.json({ orders });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get order details
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findByIdAndUser(req.params.id, req.user.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const items = await Order.getOrderItems(req.params.id);

    res.json({
      order,
      items
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all orders (Admin)
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.findAll();

    res.json({ orders });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update order status (Admin)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const affectedRows = await Order.updateStatus(req.params.id, status);

    if (affectedRows === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({ message: 'Order status updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};