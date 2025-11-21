const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
// Configure CORS to allow the frontend origin(s). You can set either
// - `FRONTEND_URL` (single origin) or
// - `FRONTEND_URLS` (comma-separated origins)
const rawFrontend = process.env.FRONTEND_URLS || process.env.FRONTEND_URL || 'http://localhost:5500';
const allowedOrigins = rawFrontend.split(',').map(u => u.trim()).filter(Boolean);
app.use(cors({
  origin: (origin, callback) => {
    // allow non-browser requests (no origin) and same-origin
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('CORS policy: Origin not allowed'));
  },
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files (for uploaded images)
app.use('/uploads', express.static('uploads'));

// Database connection
require('./config/db');

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));

// Optionally serve frontend static files when requested
// Set `SERVE_FRONTEND=true` in backend/.env to serve the frontend folder
const serveFrontend = (process.env.SERVE_FRONTEND || 'false').toLowerCase() === 'true';
if (serveFrontend) {
  const frontendDir = path.join(__dirname, '..', 'frontend');
  if (fs.existsSync(frontendDir)) {
    app.use(express.static(frontendDir));
    // For any non-API route, serve index.html (SPA fallback)
    app.get(/^(?!\/api).*/, (req, res) => {
      res.sendFile(path.join(frontendDir, 'index.html'));
    });
  } else {
    console.warn('SERVE_FRONTEND is true but frontend directory not found at', frontendDir);
    // Fallback to API index below
  }
}

// Root route (helpful API index) — only used when not serving the frontend
app.get('/', (req, res) => {
  res.json({
    message: 'API root — available endpoints listed',
    endpoints: {
      test: '/api/test',
      auth: '/api/auth',
      products: '/api/products',
      categories: '/api/categories',
      cart: '/api/cart',
      orders: '/api/orders'
    }
  });
});

// Test route
app.get('/api/test', (req, res) => {
  res.json({ message: 'API is working!' });
});
app.use(require('./middleware/errorHandler'));
// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: 'Something went wrong!', 
    error: process.env.NODE_ENV === 'development' ? err.message : undefined 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✓ Server running on http://localhost:${PORT}`);
  console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
});