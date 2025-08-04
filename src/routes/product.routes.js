const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { protect, restrictTo } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

//puplic route for admin and client
router.get('/all', productController.getAllProducts); 
router.get('/one/:id', productController.getProductById);
//protected routes
router.use(protect); 
router.get('/', restrictTo('admin', 'seller'), productController.getAllProducts); 
router.get('/:id', restrictTo('admin', 'seller'), productController.getProductById);
router.post('/', restrictTo('seller'),upload.array('images', 5), productController.createProduct);
router.patch('/:id', restrictTo('seller', 'admin'), productController.updateProduct);
router.delete('/:id', restrictTo('seller', 'admin'), productController.deleteProduct);

module.exports = router;
