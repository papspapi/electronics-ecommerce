// ========== routes/orderRoutes.js ==========
const express = require('express');
const router = express.Router();
const {
  createOrder,
  getUserOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus
} = require('../controllers/orderController');
const { verifyToken, isAdmin } = require('../middleware/auth');

router.post('/', verifyToken, createOrder);
router.get('/', verifyToken, getUserOrders);
router.get('/all', verifyToken, isAdmin, getAllOrders);
router.get('/:id', verifyToken, getOrderById);
router.put('/:id', verifyToken, isAdmin, updateOrderStatus);

module.exports = router;