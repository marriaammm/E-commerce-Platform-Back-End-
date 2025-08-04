const express = require('express');
const router = express.Router();

// Import all route modules
const userRoutes = require('./user.routes');
const productRoutes = require('./product.routes');
const tagRoutes = require('./tag.routes');
const categoryRoutes = require('./category.routes');
const orderRoutes = require('./order.routes');
const cartRoutes = require('./cart.routes');
const reviewRoutes = require('./review.routes');
const paymentRoutes = require('./payment.routes');
const discountRoutes = require('./discount.routes');
const authRoutes = require('./auth.routes');


router.use('/admin/users', userRoutes); 
router.use('/admin/products', productRoutes);
router.use('/admin/tags', tagRoutes);        
router.use('/admin/orders', orderRoutes);      
router.use('/admin/categories', categoryRoutes);
router.use('/admin/reviews', reviewRoutes);
router.use('/admin/cart', cartRoutes);    

router.use('/seller/products', productRoutes); 
router.use('/seller/tags', tagRoutes);
router.use('/seller/orders', orderRoutes);     

router.use('/products', productRoutes); 
router.use('/cart', cartRoutes);               
router.use('/reviews', reviewRoutes);         
router.use('/payments', paymentRoutes);       
router.use('/discounts', discountRoutes);      
router.use('/auth', authRoutes);   
router.use('/orders', orderRoutes);            
router.use('/tags', tagRoutes);
router.use('/categories', categoryRoutes);


module.exports = router;
