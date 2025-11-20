const db = require('../config/db');

class Cart {
  // Get user's cart with product details
  static async findByUserId(userId) {
    const [cartItems] = await db.query(
      `SELECT c.*, p.name, p.price, p.image_url, p.stock_quantity,
              (c.quantity * p.price) as subtotal
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ?`,
      [userId]
    );

    const total = cartItems.reduce((sum, item) => sum + parseFloat(item.subtotal), 0);

    return {
      items: cartItems,
      summary: {
        itemCount: cartItems.length,
        total: total.toFixed(2)
      }
    };
  }

  // Find specific cart item
  static async findItem(userId, productId) {
    const [items] = await db.query(
      'SELECT * FROM cart WHERE user_id = ? AND product_id = ?',
      [userId, productId]
    );
    return items[0];
  }

  // Add item to cart
  static async addItem(userId, productId, quantity = 1) {
    const [result] = await db.query(
      'INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)',
      [userId, productId, quantity]
    );
    return result.insertId;
  }

  // Update cart item quantity
  static async updateQuantity(cartItemId, userId, quantity) {
    const [result] = await db.query(
      'UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?',
      [quantity, cartItemId, userId]
    );
    return result.affectedRows;
  }

  // Update existing item quantity (add to existing)
  static async incrementQuantity(cartItemId, quantity) {
    const [result] = await db.query(
      'UPDATE cart SET quantity = quantity + ? WHERE id = ?',
      [quantity, cartItemId]
    );
    return result.affectedRows;
  }

  // Remove item from cart
  static async removeItem(cartItemId, userId) {
    const [result] = await db.query(
      'DELETE FROM cart WHERE id = ? AND user_id = ?',
      [cartItemId, userId]
    );
    return result.affectedRows;
  }

  // Clear entire cart
  static async clearCart(userId) {
    const [result] = await db.query('DELETE FROM cart WHERE user_id = ?', [userId]);
    return result.affectedRows;
  }

  // Get cart item with product stock info
  static async getItemWithStock(cartItemId, userId) {
    const [items] = await db.query(
      `SELECT c.product_id, p.stock_quantity 
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.id = ? AND c.user_id = ?`,
      [cartItemId, userId]
    );
    return items[0];
  }
}

module.exports = Cart;