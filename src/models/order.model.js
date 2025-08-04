const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const orderSchema = new Schema({
    orderNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    subtotal: {
        type: Number,
        required: true,
        min: 0
    },
    Tax: {
        type: Number,
        required: true,
        min: 0
    },
    shippingFee: {
        type: Number,
        required: true,
        min: 0
    },
    total:{
        type: Number,
        required: true,
        min: 0
    },
    orderStatus:{
        type:String,
        enum:['pending','shipped','delivered','cancelled'],
        default:'pending'
    },
    shippingAddress: {
        street: { type: String, required: true },
        city: { type: String, required: true },
        governerate: { type: String, required: true },
        zipCode: { type: String, required: true }
    },
    paymentMethod: {
        type: String,
        enum: ['credit_card', 'COD'],
        required: true
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'completed', 'failed'],
        default: 'pending'
    },
    trackingNumber: {
        type: String,
        trim: true
    },
    deliveredAt:{
        type: Date,
    },
    notes: {
        type: String,
    },
    sellerIds:[{
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }],
    discountApplied: {
        type: Number,
        default: 0,
        min: 0
    },
    couponId: {
        type: Schema.Types.ObjectId,
        ref: 'discount'
    },
}, {
    timestamps:true

});

module.exports = mongoose.model('Order', orderSchema);