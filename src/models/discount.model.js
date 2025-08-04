const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const discountSchema = new Schema({
    code: { type: String, required: true, unique: true, trim: true },
    type: { type: String, required: true, enum: ['percentage', 'fixed'] },
    value: { type: Number, required: true, min: 0 },
    minPurchase: { type: Number, default: 0 },
    usageLimit: { type: Number, default: 1 },
    usedCount: { type: Number, default: 0 },
    // perUserLimit: { type: Number, default: 1 }, how to implement this?
    apllicableProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    applicableCategories: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
    creeatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
}, {
    timestamps: true
});

module.exports = mongoose.model('Discount', discountSchema);