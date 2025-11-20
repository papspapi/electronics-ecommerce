const Product = require('../models/Product');

// Get all products with filters and pagination
exports.getAllProducts = async (req, res) => {
  try {
    const filters = {
      category: req.query.category,
      search: req.query.search,
      minPrice: req.query.minPrice,
      maxPrice: req.query.maxPrice,
      page: req.query.page || 1,
      limit: req.query.limit || 12
    };

    const result = await Product.findAll(filters);

    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single product by ID
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ product });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get products by category
exports.getProductsByCategory = async (req, res) => {
  try {
    const products = await Product.findByCategory(req.params.categoryId);

    res.json({ products });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create product (Admin only)
exports.createProduct = async (req, res) => {
  try {
    const { category_id, name, description, price, stock_quantity, brand, image_url } = req.body;

    if (!category_id || !name || !price) {
      return res.status(400).json({ message: 'Please provide category, name and price' });
    }

    const productId = await Product.create({
      category_id,
      name,
      description,
      price,
      stock_quantity,
      brand,
      image_url
    });

    res.status(201).json({
      message: 'Product created successfully',
      product: { id: productId, ...req.body }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update product (Admin only)
exports.updateProduct = async (req, res) => {
  try {
    const { category_id, name, description, price, stock_quantity, brand, image_url } = req.body;

    const affectedRows = await Product.update(req.params.id, {
      category_id,
      name,
      description,
      price,
      stock_quantity,
      brand,
      image_url
    });

    if (affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: 'Product updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete product (Admin only)
exports.deleteProduct = async (req, res) => {
  try {
    const affectedRows = await Product.delete(req.params.id);

    if (affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};