const { Tags } = require('../../models');
const { faker } = require('@faker-js/faker');

async function seedTags() {
    await Tags.deleteMany({});
    console.log('🧹 Cleared Tags collection');

    const tagSet = new Set();
    while (tagSet.size < 10) {
        tagSet.add(faker.commerce.productAdjective());
    }

    const tagsArray = [...tagSet].map(name => ({
        name,
        slug: faker.helpers.slugify(name.toLowerCase()),
        description: faker.commerce.productDescription()
    }));

    const tags = await Tags.insertMany(tagsArray);
    console.log(`🏷️ Seeded ${tags.length} tags`);
    return tags;
}

module.exports = seedTags;
