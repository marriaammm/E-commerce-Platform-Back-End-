const path = require('path');
const fs = require('fs');
const { Category } = require('../../models');
const { faker } = require('@faker-js/faker');
const { uploadFileToCloudinary } = require('../utils/cloudinary');

async function seedCategories() {
    await Category.deleteMany({});
    console.log('🧹 Cleared Categories collection');

    const categoryImagesDir = path.join(__dirname, '..', 'images', 'categories');
    const categoryImages = fs.existsSync(categoryImagesDir) ? fs.readdirSync(categoryImagesDir) : [];
    const defaultImage = 'https://placehold.co/600x400?text=Category';

    const categoriesData = [];

    for (let i = 0; i < 6; i++) {
        const imgFile = categoryImages[i % categoryImages.length];
        const imgUrl = imgFile
            ? await uploadFileToCloudinary(path.join(categoryImagesDir, imgFile), `category_${i + 1}`, 'categories')
            : defaultImage;

        categoriesData.push({
            name: faker.commerce.department() + ` ${i + 1}`,
            description: faker.commerce.productDescription(),
            image: imgUrl
        });
    }

    const categories = await Category.insertMany(categoriesData);
    console.log(`📁 Seeded ${categories.length} categories`);
    return categories;
}

module.exports = seedCategories;
