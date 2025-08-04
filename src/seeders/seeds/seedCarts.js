const { Cart, CartItem } = require('../../models');
const { faker } = require('@faker-js/faker');

async function seedCarts(clients, products) {
    await Cart.deleteMany({});
    await CartItem.deleteMany({});
    console.log('🧹 Cleared Cart & CartItem collections');

    if (!clients.length || !products.length) {
        throw new Error('❌ Missing clients or products for cart seeding');
    }

    const createdCarts = [];

    for (const client of clients) {
        const items = faker.helpers.arrayElements(products, faker.number.int({ min: 1, max: 5 }));
        const cartItemsData = items.map(prod => {
            const qty = faker.number.int({ min: 1, max: 3 });
            return {
                productId: prod._id,
                quantity: qty,
                price: prod.price,
                name: prod.name
            };
        });

        const totalAmount = cartItemsData.reduce((sum, it) => sum + it.price * it.quantity, 0);

        const cart = await Cart.create({
            userId: client._id,
            totalAmount,
        });

        await Promise.all(
            cartItemsData.map(ci =>
                CartItem.create({
                    ...ci,
                    cartId: cart._id
                })
            )
        );

        createdCarts.push(cart);
    }

    console.log(`✅ Seeded ${createdCarts.length} carts`);
    return createdCarts;
}

module.exports = seedCarts;
