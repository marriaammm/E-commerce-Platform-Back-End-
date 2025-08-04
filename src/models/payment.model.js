const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const paymentSchema = new Schema({
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    method: { type: String, required: true },
    amount: { type: Number, required: false, min: 0 },
    currency: { type: String, required: true },
    status: { type: String, required: true, enum: ['Pending', 'Completed', 'Failed'], default: 'Pending' },
    transactionId: { type: String, required: false, trim: true },
}, {
    timestamps: true
});

module.exports = mongoose.model('Payment', paymentSchema);