const path = require('path');
const fs = require('fs');
const { faker } = require('@faker-js/faker');
const { Product } = require('../../models');
const { uploadFileToCloudinary } = require('../utils/cloudinary');

async function seedProducts(sellers, categories, tags) {
    await Product.deleteMany({});
    console.log('🧹 Cleared Products collection');

    if (!sellers.length || !categories.length) {
        throw new Error('Sellers or Categories must exist before seeding products.');
    }

    const productImagesDir = path.join(__dirname, '..', 'images', 'products');
    const productImages = fs.existsSync(productImagesDir)
        ? fs.readdirSync(productImagesDir)
        : [];
    const defaultImage = 'https://placehold.co/400x400.png';

    const productData = [];
    for (let i = 0; i < 20; i++) {
        const seller = sellers[i % sellers.length];
        const category = categories[i % categories.length];
        const chosenTags = tags.length
            ? faker.helpers.arrayElements(tags, { min: 1, max: 3 }).map(t => t._id)
            : [];

        const imgFile = productImages[i % productImages.length];
        const imageUrl = imgFile
            ? await uploadFileToCloudinary(
                path.join(productImagesDir, imgFile),
                `product_${i + 1}`,
                'products'
            )
            : defaultImage;

        const approvalStatuses = ['pending', 'approved', 'rejected'];
        const approvalStatus = faker.helpers.arrayElement(approvalStatuses);

        productData.push({
            name: faker.commerce.productName(),
            description: faker.commerce.productDescription(),
            price: faker.commerce.price({ min: 50, max: 2000 }),
            salePrice: faker.commerce.price({ min: 10, max: 49 }),
            sku: faker.string.uuid(),

            image: imageUrl,
            images: [imageUrl],

            sellerId: seller._id,
            categoryId: category._id,
            tags: chosenTags,

            approvalStatus,

            stock: {
                quantity: faker.number.int({ min: 10, max: 100 }),
                lowStockThreshold: faker.number.int({ min: 1, max: 5 }),
                isInstock: true,
                reservedQuantity: 0
            },

            specifications: {
                weight: faker.commerce.productAdjective() + ' 1kg',
                dimensions: '10x10x10 cm',
                color: faker.color.human(),
                material: 'Plastic',
                other: { madeIn: faker.location.country() }
            }
        });
    }

    const products = await Product.insertMany(productData);
    console.log(`📦 Seeded ${products.length} products`);
    return products;
}

module.exports = seedProducts;
