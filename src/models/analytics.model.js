const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const analyticsSchema = new Schema({
    type: {
        type: String,
        required: true,    
    },
    date: {
        type: Date,
        required: true,
        default: Date.now
    },
    data: {
        type: Schema.Types.Mixed,
        required: true
    },
});

module.exports = mongoose.model('Analytics', analyticsSchema);