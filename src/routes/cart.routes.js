const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cart.controller');
const { protect, restrictTo } = require('../middlewares/auth');

router.get('/all', protect, restrictTo('admin'), cartController.getAllCarts);
router.get('/:id', protect,restrictTo('admin'), cartController.getCartById);
router.delete('/clear/:id', protect,restrictTo('admin'), cartController.deleteCart);

router.get('/', protect, cartController.getCartById);
router.patch('/add/:id', protect, cartController.addToCart);
router.patch('/remove/:id', protect, cartController.removeFromCart);
router.delete('/delete-item/:id', cartController.removeItemFromCart);
router.delete('/clear/', protect, cartController.deleteCart);




module.exports = router;