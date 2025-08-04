const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const addressSchema = new mongoose.Schema({
    type: {
      type: String,
      enum: ['billing', 'shipping'],
      required: true
    },
    street: {
      type: String,
      trim: true,
      required: true
    },
    city: {
      type: String,
      trim: true,
      required: true
    },
    governerate: {
      type: String,
      trim: true,
      required: true
    },
    isDefault: {
      type: Boolean,
      default: false
    }
  }, { _id: true });


const sellerInfoSchema = new mongoose.Schema({
    storeName: {
      type: String,
      trim: true
    },
    description: {
      type: String
    },
    bankDetails: {
      type: Object
    },
    storeRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    approvalStatus: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    }

}, { _id: false });


const userSchema = new Schema({
    email: {
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    password:{
        type: String,
        required: true
    },
    firstName:{
        type: String,
        trim: true,
        required: true
    },
    lastName:{
        type: String,
        trim: true,
        required: true
    },
    phoneNumber:{
        type: String,
        required: true,
        unique: true,
        validate: {
          validator: function(value) {
            return /^01[0125][0-9]{8}$/.test(value);
        },
        message: props => `${props.value} is not a valid phone number!`
        }
    },
    addresses:[addressSchema],
    role:{
        type: String,
        enum: ['admin', 'client','seller'],
        default: 'client'
    },
    isActive:{
        type: Boolean,
        default: true
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    profileImage:{
        type: String,
        trim: true,
        default: "https://placehold.co/200x200.png"
    },
    sellerInfo: sellerInfoSchema,
    lastLogin: {
        type: Date,
    },
},
{timestamps: true}
);


userSchema.virtual('fullName').get(function() {
    return `${this.firstName} ${this.lastName}`;
});

module.exports = mongoose.model("User", userSchema);