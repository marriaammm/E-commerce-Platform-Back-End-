const mongoose = require('mongoose');
const slugify = require('slugify');
const Schema = mongoose.Schema;

const tagSchema = new Schema({
  name: { type: String, required: true, unique: true, trim: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String }
});

tagSchema.pre('validate', function(next) {
  if (this.name && !this.slug) {
    this.slug = slugify(this.name, { lower: true });
  }
  next();
});

module.exports = mongoose.model('Tag', tagSchema);
