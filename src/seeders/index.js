require('dotenv').config();
const connectDB = require('../config/db');
const AppError = require('../utils/appError');

const seedUsers = require('./seeds/seedUsers');
const seedCategories = require('./seeds/seedCategories');
const seedTags = require('./seeds/seedTags');
const seedProducts = require('./seeds/seedProducts');
const seedOrders = require('./seeds/seedOrders');
const seedPayments = require('./seeds/seedPayments');
const seedReviews = require('./seeds/seedReviews');
const seedCarts = require('./seeds/seedCarts');

async function seedAll() {
    try {
        await connectDB();
        console.log('🗄 Connected to DB');

        const { sellers, clients } = await seedUsers();
        const categories = await seedCategories();
        const tags = await seedTags();
        const products = await seedProducts(sellers, categories, tags);
        const carts = await seedCarts(clients, products);
        const orders = await seedOrders(clients, sellers, products);
        await seedPayments(orders, clients);
        await seedReviews(orders);


        console.log('\n🎉 ALL SEEDING COMPLETE');
        process.exit(0);
    } catch (err) {
        const error = new AppError(
            `Seeding failed: ${err.message}`,
            err.statusCode || 500
        );
        console.error('❌', error);
        process.exit(1);
    }
}

seedAll();
