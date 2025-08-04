const { Payment } = require('../../models');
const { faker } = require('@faker-js/faker');

async function seedPayments(orders, clients) {
    await Payment.deleteMany({});
    console.log('🧹 Cleared Payments collection');

    if (!orders.length || !clients.length) {
        throw new Error('❌ Missing orders or clients for payments seed');
    }

    const payments = orders.map(order => ({
        orderId: order._id,
        userId: order.customerId,
        method: faker.helpers.arrayElement(['credit_card', 'COD']),
        amount: order.total,
        currency: 'EGP',
        status: faker.helpers.arrayElement(['Pending', 'Completed', 'Failed']),
        transactionId: faker.string.uuid()
    }));

    await Payment.insertMany(payments);
    console.log(`💳 Seeded ${payments.length} payments`);
}

module.exports = seedPayments;
