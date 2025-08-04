const { Review, OrderItem } = require('../../models');
const { faker } = require('@faker-js/faker');

async function seedReviews(orders) {
    await Review.deleteMany({});
    console.log('🧹 Cleared Reviews collection');

    const orderIds = orders.map(o => o._id);
    const items = await OrderItem.find({ orderId: { $in: orderIds } });
    if (!items.length) {
        throw new Error('❌ No ordered items found to seed reviews');
    }

    const sample = faker.helpers.arrayElements(items, Math.min(items.length, 20));

    const reviewsData = sample.map(item => {
        const order = orders.find(o => o._id.equals(item.orderId));
        return {
            productId: item.productId,
            userId: order.customerId,
            orderId: item.orderId,
            title: faker.lorem.words(3),
            rating: faker.number.int({ min: 1, max: 5 }),
            comment: faker.lorem.sentences(2),
            images: [],                  
            helpfulCount: faker.number.int({ min: 0, max: 50 }),
            reportCount: 0,
            isEdited: false,
            status: 'active'
        };
    });

    const reviews = await Review.insertMany(reviewsData);
    console.log(`💬 Seeded ${reviews.length} reviews`);
    return reviews;
}

module.exports = seedReviews;
