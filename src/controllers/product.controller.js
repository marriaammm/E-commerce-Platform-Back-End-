const cloudinary = require('../config/cloudinary');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');
const Product = require('../models/product.model');
const { upsertTagIds } = require('../utils/tagUtils');
const { upsertCategoryId } = require('../utils/categoryUtils');
const { formatProduct } = require('../utils/productFormatter');
const { getProductFilterByRole, hasAccessToProduct } = require('../utils/productAccess');



exports.getAllProducts = catchAsync(async (req, res, next) => {
    const filter = getProductFilterByRole(req.user);
    const products = await Product.find(filter)
        .populate('categoryId', 'name')
        .populate('tags', 'name')
        .populate('sellerId', 'name');
    const cleanedProducts = products.map(formatProduct);
    res.status(200).json({
        success: true,
        results: products.length,
        data: cleanedProducts
    });
});



exports.getProductById = catchAsync(async (req, res, next) => {
    const product = await Product.findById(req.params.id)
        .populate('categoryId', 'name')
        .populate('tags', 'name')
        .populate('sellerId', 'name');
    if (!product) {
        return next(new AppError('Product not found', 404));
    }
    if (!hasAccessToProduct(product, req.user)) {
        return next(new AppError('Access denied: You are not authorized to view this product', 403));
    }
    const cleanedProduct = formatProduct(product);
    res.status(200).json({
        success: true,
        data: cleanedProduct
    });
});



exports.createProduct = catchAsync(async (req, res, next) => {
    const tagNames = Array.isArray(req.body.tags)
        ? req.body.tags
        : req.body.tags
            ? [req.body.tags]
            : [];

    const tagIds = await upsertTagIds(tagNames);
    const categoryId = await upsertCategoryId({
        name: req.body.categoryName,
        description: req.body.categoryDescription,
        image: req.body.categoryImage
    });

    let imageUrls = [];
    if (req.files && req.files.length) {
        for (const file of req.files) {
            const base64 = file.buffer.toString("base64");
            const dataUri = `data:${file.mimetype};base64,${base64}`;
            const uploadRes = await cloudinary.uploader.upload(dataUri, {
                folder: "products",
                resource_type: "image"
            });
            imageUrls.push(uploadRes.secure_url);
        }
    }

    const productData = {
        ...req.body,
        categoryId,
        tags: tagIds,
        sellerId: req.user._id,
        images: imageUrls
    };

    const product = new Product(productData);
    await product.save();

    res.status(201).json({
        success: true,
        data: product
    });
});



exports.updateProduct = catchAsync(async (req, res, next) => {
    const product = await Product.findById(req.params.id);
    if (!product) {
        return next(new AppError('Product not found', 404));
    }

    if (!hasAccessToProduct(product, req.user)) {
        return next(new AppError('Access denied: Not your product', 403));
    }

    Object.assign(product, req.body);
    await product.save();

    const cleanedProduct = formatProduct(product);
    res.status(200).json({
        success: true,
        data: cleanedProduct
    });
});



exports.deleteProduct = catchAsync(async (req, res, next) => {
    const product = await Product.findById(req.params.id);
    if (!product) {
        return next(new AppError('Product not found', 404));
    }

    if (!hasAccessToProduct(product, req.user)) {
        return next(new AppError('Access denied: Not your product', 403));
    }

    await Product.findByIdAndDelete(req.params.id);

    res.status(200).json({
        success: true,
        message: 'Product deleted successfully'
    });
});
