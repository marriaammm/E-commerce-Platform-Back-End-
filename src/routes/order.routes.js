const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { protect, restrictTo} = require('../middlewares/auth');

router.use(protect);
router.post('/', restrictTo('client'), orderController.createOrder);
router.get('/my-orders', restrictTo('client'), orderController.getAllOrders);
router.delete('/my-orders/:id', restrictTo('client'), orderController.deleteOrder);

router.get('/', restrictTo('admin','seller'), orderController.getAllOrders);
router.get('/:id', restrictTo('admin','seller','client'), orderController.getOrderById);
router.patch('/:id', restrictTo('admin','seller','client'), orderController.updateOrder);
router.delete('/:id', restrictTo('admin'), orderController.deleteOrder);

module.exports = router;