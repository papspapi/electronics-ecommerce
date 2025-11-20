const db = require('../config/db');

class Product {
  // Get all products with filters and pagination
  static async findAll(filters = {}) {
    const { category, search, minPrice, maxPrice, page = 1, limit = 12 } = filters;
    const offset = (page - 1) * limit;

    let query = `
      SELECT p.*, c.name as category_name 
      FROM products p 
      JOIN categories c ON p.category_id = c.id 
      WHERE 1=1
    `;
    const params = [];

    if (category) {
      query += ' AND p.category_id = ?';
      params.push(category);
    }

    if (search) {
      query += ' AND (p.name LIKE ? OR p.description LIKE ? OR p.brand LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (minPrice) {
      query += ' AND p.price >= ?';
      params.push(minPrice);
    }

    if (maxPrice) {
      query += ' AND p.price <= ?';
      params.push(maxPrice);
    }

    // Get total count
    const countQuery = query.replace('SELECT p.*, c.name as category_name', 'SELECT COUNT(*) as total');
    const [countResult] = await db.query(countQuery, params);
    const total = countResult[0].total;

    // Get paginated results
    query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [products] = await db.query(query, params);

    return {
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  // Find product by ID
  static async findById(id) {
    const [products] = await db.query(
      `SELECT p.*, c.name as category_name 
       FROM products p 
       JOIN categories c ON p.category_id = c.id 
       WHERE p.id = ?`,
      [id]
    );
    return products[0];
  }

  // Find products by category
  static async findByCategory(categoryId) {
    const [products] = await db.query(
      `SELECT p.*, c.name as category_name 
       FROM products p 
       JOIN categories c ON p.category_id = c.id 
       WHERE p.category_id = ?
       ORDER BY p.created_at DESC`,
      [categoryId]
    );
    return products;
  }

  // Create product
  static async create(productData) {
    const { category_id, name, description, price, stock_quantity, brand, image_url } = productData;
    const [result] = await db.query(
      `INSERT INTO products (category_id, name, description, price, stock_quantity, brand, image_url) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [category_id, name, description, price, stock_quantity || 0, brand, image_url]
    );
    return result.insertId;
  }

  // Update product
  static async update(id, productData) {
    const { category_id, name, description, price, stock_quantity, brand, image_url } = productData;
    const [result] = await db.query(
      `UPDATE products 
       SET category_id = ?, name = ?, description = ?, price = ?, 
           stock_quantity = ?, brand = ?, image_url = ?
       WHERE id = ?`,
      [category_id, name, description, price, stock_quantity, brand, image_url, id]
    );
    return result.affectedRows;
  }

  // Delete product
  static async delete(id) {
    const [result] = await db.query('DELETE FROM products WHERE id = ?', [id]);
    return result.affectedRows;
  }

  // Update stock quantity
  static async updateStock(id, quantity) {
    const [result] = await db.query(
      'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
      [quantity, id]
    );
    return result.affectedRows;
  }

  // Check stock availability
  static async checkStock(id, quantity) {
    const [products] = await db.query(
      'SELECT stock_quantity FROM products WHERE id = ?',
      [id]
    );
    return products[0] && products[0].stock_quantity >= quantity;
  }
}

module.exports = Product;