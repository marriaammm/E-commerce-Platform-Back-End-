const Tag = require('../models/tags.model');
const slugify = require('slugify');

async function upsertTagIds(names = []) {
    const existing = await Tag.find({ name: { $in: names } });
    const existingNames = new Set(existing.map(t => t.name));

    const newNames = names.filter(n => !existingNames.has(n));
    const created = newNames.length
        ? await Tag.insertMany(
            newNames.map(n => ({ name: n, slug: slugify(n, { lower: true }) }))
        )
        : [];

    return [
        ...existing.map(t => t._id),
        ...created.map(t => t._id)
    ];
}

module.exports = { upsertTagIds };
