const db = require('../config/db');

class Category {
  // Get all categories with product count
  static async findAll() {
    const [categories] = await db.query(
      `SELECT c.*, 
              (SELECT COUNT(*) FROM products WHERE category_id = c.id) as product_count
       FROM categories c
       ORDER BY c.name`
    );
    return categories;
  }

  // Find category by ID
  static async findById(id) {
    const [categories] = await db.query('SELECT * FROM categories WHERE id = ?', [id]);
    return categories[0];
  }

  // Create category (for future admin feature)
  static async create(categoryData) {
    const { name, description } = categoryData;
    const [result] = await db.query(
      'INSERT INTO categories (name, description) VALUES (?, ?)',
      [name, description]
    );
    return result.insertId;
  }

  // Update category
  static async update(id, categoryData) {
    const { name, description } = categoryData;
    const [result] = await db.query(
      'UPDATE categories SET name = ?, description = ? WHERE id = ?',
      [name, description, id]
    );
    return result.affectedRows;
  }

  // Delete category
  static async delete(id) {
    const [result] = await db.query('DELETE FROM categories WHERE id = ?', [id]);
    return result.affectedRows;
  }
}

module.exports = Category;