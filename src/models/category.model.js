const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const categorySchema = new Schema({
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required:true },
    image: { type: String, required: true , trim: true },
    },{
        timestamps: true
    });

module.exports = mongoose.model('Category', categorySchema);