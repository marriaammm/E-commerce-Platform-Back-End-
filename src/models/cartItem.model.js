const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const cartItemSchema = new Schema({
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    cartId: { type: Schema.Types.ObjectId, ref: 'Cart', required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true ,min: 0 },
    addedAt: { type: Date, default: Date.now },
    name: { type: String, required: true },
});

cartItemSchema.virtual('subtotal').get(function() {
    return this.price * this.quantity;
});
module.exports = mongoose.model('CartItem', cartItemSchema);