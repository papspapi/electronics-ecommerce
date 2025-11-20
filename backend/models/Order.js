const db = require('../config/db');

class Order {
  // Create new order
  static async create(orderData) {
    const { user_id, total_amount, shipping_address, payment_method, status = 'pending' } = orderData;
    const [result] = await db.query(
      `INSERT INTO orders (user_id, total_amount, shipping_address, payment_method, status) 
       VALUES (?, ?, ?, ?, ?)`,
      [user_id, total_amount, shipping_address, payment_method || 'cash', status]
    );
    return result.insertId;
  }

  // Add items to order
  static async addOrderItem(orderItemData) {
    const { order_id, product_id, quantity, price } = orderItemData;
    const [result] = await db.query(
      'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
      [order_id, product_id, quantity, price]
    );
    return result.insertId;
  }

  // Get user's orders
  static async findByUserId(userId) {
    const [orders] = await db.query(
      `SELECT o.*, 
              (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
       FROM orders o
       WHERE o.user_id = ?
       ORDER BY o.created_at DESC`,
      [userId]
    );
    return orders;
  }

  // Get order by ID
  static async findById(orderId) {
    const [orders] = await db.query('SELECT * FROM orders WHERE id = ?', [orderId]);
    return orders[0];
  }

  // Get order by ID and user (for security)
  static async findByIdAndUser(orderId, userId) {
    const [orders] = await db.query(
      'SELECT * FROM orders WHERE id = ? AND user_id = ?',
      [orderId, userId]
    );
    return orders[0];
  }

  // Get order items
  static async getOrderItems(orderId) {
    const [items] = await db.query(
      `SELECT oi.*, p.name, p.image_url
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [orderId]
    );
    return items;
  }

  // Get all orders (Admin)
  static async findAll() {
    const [orders] = await db.query(
      `SELECT o.*, u.name as customer_name, u.email as customer_email,
              (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count
       FROM orders o
       JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC`
    );
    return orders;
  }

  // Update order status
  static async updateStatus(orderId, status) {
    const [result] = await db.query(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, orderId]
    );
    return result.affectedRows;
  }

  // Get cart items for order creation
  static async getCartItemsForOrder(userId) {
    const [items] = await db.query(
      `SELECT c.product_id, c.quantity, p.price, p.stock_quantity
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ?`,
      [userId]
    );
    return items;
  }

  // Delete order (if needed)
  static async delete(orderId) {
    const [result] = await db.query('DELETE FROM orders WHERE id = ?', [orderId]);
    return result.affectedRows;
  }
}

module.exports = Order;