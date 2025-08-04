const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const cartSchema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    totalAmount: { type: Number, required: true, min: 0 },
    expiresAt: { type: Date, required: true , default: (new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)) }, 
}, {
    timestamps: true
});

module.exports = mongoose.model('Cart', cartSchema);