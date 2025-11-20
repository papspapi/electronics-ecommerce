const db = require('../config/db');

class User {
  // Find user by email
  static async findByEmail(email) {
    const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    return users[0];
  }

  // Find user by ID
  static async findById(id) {
    const [users] = await db.query(
      'SELECT id, name, email, phone, address, role, created_at FROM users WHERE id = ?',
      [id]
    );
    return users[0];
  }

  // Create new user
  static async create(userData) {
    const { name, email, password, phone, address } = userData;
    const [result] = await db.query(
      'INSERT INTO users (name, email, password, phone, address) VALUES (?, ?, ?, ?, ?)',
      [name, email, password, phone || null, address || null]
    );
    return result.insertId;
  }

  // Update user
  static async update(id, userData) {
    const { name, email, phone, address } = userData;
    const [result] = await db.query(
      'UPDATE users SET name = ?, email = ?, phone = ?, address = ? WHERE id = ?',
      [name, email, phone, address, id]
    );
    return result.affectedRows;
  }

  // Delete user
  static async delete(id) {
    const [result] = await db.query('DELETE FROM users WHERE id = ?', [id]);
    return result.affectedRows;
  }

  // Check if email exists
  static async emailExists(email) {
    const [users] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    return users.length > 0;
  }
}

module.exports = User;