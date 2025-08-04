const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const { protect, restrictTo } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

router.get('/', categoryController.getAllCategories);
router.get('/:id', categoryController.getCategoryById);

router.use(protect); 
router.post('/',restrictTo('admin'),upload.single('image'), categoryController.createCategory);

router.put('/:id',restrictTo('admin'), categoryController.updateCategory);

router.delete('/:id',restrictTo('admin'), categoryController.deleteCategory);

module.exports = router;