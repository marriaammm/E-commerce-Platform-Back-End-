const Category = require('../models/category.model');
const Product = require('../models/product.model');
const cloudinary = require('../config/cloudinary');


exports.getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find();
        res.status(200).json({
            success: true,
            results: categories.length,
            data: categories
        });
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({ error: 'Server error occurred while fetching categories' });
    }
};

exports.getCategoryById = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }
        res.status(200).json({
            success: true,
            data: category
        });
    } catch (error) {
        console.error('Error fetching category:', error);
        res.status(500).json({ error: 'Server error occurred while fetching category' });
    }
};

exports.createCategory = async (req, res) => {
    try {
        const { name, description } = req.body;

        let imageUrl = '';

        if (req.file) {
            const base64 = req.file.buffer.toString("base64");
            const dataUri = `data:${req.file.mimetype};base64,${base64}`;
            const uploadRes = await cloudinary.uploader.upload(dataUri, {
                folder: "categories",
                resource_type: "image",
            });
            imageUrl = uploadRes.secure_url;
        }
    
        const existingCategory = await Category.findOne({ name });
    if (existingCategory) {
        return res.status(400).json({ error: 'Category with this name already exists' });
    }

    const newCategory = new Category({ name, description, image: imageUrl});
    await newCategory.save();

    res.status(201).json({
        success: true,
        data: newCategory
    });
} catch (error) {
    console.error('Error creating category:', error);
    if (error.name === 'ValidationError') {
        return res.status(400).json({ error: error.message });
    }
    if (error.code === 11000) {
        return res.status(400).json({
            error: `Duplicate value: ${Object.keys(error.keyValue)[0]} already exists.`
        });
    }
    res.status(500).json({ error: 'Server error occurred while creating category' });
}
};

// Update category
exports.updateCategory = async (req, res) => {
    try {
        const { name } = req.body;

        if (name) {
            const existingCategory = await Category.findOne({
                name,
                _id: { $ne: req.params.id }
            });
            if (existingCategory) {
                return res.status(400).json({ error: 'Category with this name already exists' });
            }
        }

        const updatedCategory = await Category.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedCategory) {
            return res.status(404).json({ error: 'Category not found' });
        }

        res.status(200).json({
            success: true,
            data: updatedCategory
        });
    } catch (error) {
        console.error('Error updating category:', error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({ error: error.message });
        }
        res.status(500).json({ error: 'Server error occurred while updating category' });
    }
};

// Delete category
exports.deleteCategory = async (req, res) => {
    try {
        const productCount = await Product.countDocuments({ category: req.params.id });

        if (productCount > 0) {
            return res.status(400).json({
                error: `Cannot delete category: it has ${productCount} associated products. Reassign or delete these products first.`
            });
        }

        const deletedCategory = await Category.findByIdAndDelete(req.params.id);
        if (!deletedCategory) {
            return res.status(404).json({ error: 'Category not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Category deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting category:', error);
        res.status(500).json({ error: 'Server error occurred while deleting category' });
    }
};
