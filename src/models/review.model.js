const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const reviewSchema = new Schema({
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    title: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
    images: [{ type: String, trim: true }],
    helpfulCount: { type: Number, default: 0 },
    reportCount: { type: Number, default: 0 },
    isEdited: { type: Boolean, default: false },
    status: { type: String, required: true, enum: ['active', 'removed'], default: 'active' },
    },
    {
    timestamps: true
});

module.exports = mongoose.model('Review', reviewSchema);