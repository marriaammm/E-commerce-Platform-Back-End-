const Category = require('../models/category.model');
const slugify = require('slugify');


async function upsertCategoryId({ name, description, image }) {
    if (!name) throw new Error('Category name is required');

    let category = await Category.findOne({ name });

    if (category) return category._id;

    category = new Category({
        name,
        description: description || 'No description provided',
        image: image || 'https://via.placeholder.com/300?text=Category',
        slug: slugify(name, { lower: true })
    });

    await category.save();
    return category._id;
}

module.exports = { upsertCategoryId };
