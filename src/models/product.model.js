const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const specificationsSchema = new mongoose.Schema({
    weight: {
      type: String,
    },
    dimensions: {
      type: String
    },
    color: {
      type: String
    },
    material: {
      type: String
    },
    other: {
      type: mongoose.Schema.Types.Mixed
    }
  }, { _id: false });

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    salePrice: {
        type: Number,
        min: 0,
        required: true,
        validate: {
          validator: function (value) {
            return value <= this.price;
          },
          message: "Sale price must be less than or equal to the original price.",
        },
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    images: [{
        type: String,
        trim: true
    }],
    tags: [{ 
        type: Schema.Types.ObjectId,
        ref: 'Tag' 
    }],
    sellerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    stock:{
      quantity: {
        type: Number,
        required: true,
        min: 0,
      },
      lowStockThreshold: {
        type: Number,
        required: true,
        min: 0,
      },
      isInstock: {
        type: Boolean,
        default: true,
      },
      reservedQuantity: {
        type: Number,
        default: 0,
        min: 0,
      },
    },
    specifications: specificationsSchema,
    sku: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
