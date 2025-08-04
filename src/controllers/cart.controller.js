const Cart = require("../models/cart.model");
const CartItem = require("../models/cartItem.model");
const Product = require("../models/product.model");
const User = require("../models/user.model");

exports.getAllCarts = async (req, res) => {
  try {
    const carts = await CartItem.aggregate([
      {
        $lookup: {
          from: "carts",
          localField: "cartId",
          foreignField: "_id",
          as: "cart",
        },
      },
      { $unwind: "$cart" },
      {
        $lookup: {
          from: "users",
          localField: "cart.userId",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $group: {
          _id: "$cartId",
          userId: { $first: "$user._id" },
          userName: {
            $first: { $concat: ["$user.firstName", " ", "$user.lastName"] },
          },
          totalAmount: { $sum: { $multiply: ["$price", "$quantity"] } },
          cartItems: {
            $push: {
              productId: "$productId",
              quantity: "$quantity",
              subtotal: { $multiply: ["$price", "$quantity"] },
              name: "$name",
            },
          },
        },
      },
    ]);

    if (!carts || carts.length === 0) {
      return res.status(404).json({ error: "No carts found" });
    }
    res.status(200).json({
      status: "success",
      data: { carts },
    });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};
exports.addToCart = async (req, res) => {
  try {
    let { productData, cart } = await dataPreparing(req, res);
    if (!cart) {
      cart = new Cart({ userId: req.user._id, totalAmount: 0 });
      await cart.save();
    }
    const currentCartItem = await CartItem.findOne({
      cartId: cart._id,
      productId: productData._id,
    });
    if (productData.stock.quantity - (currentCartItem ? currentCartItem.quantity : 0) < 1) {
      return res.status(404).json({ error: "Product is out of stock" });
    }
    if (currentCartItem) {
      currentCartItem.quantity += 1;
      await currentCartItem.save();
    } else {
      const cartItem = new CartItem({
        cartId: cart._id,
        productId: productData._id,
        quantity: 1,
        price: productData.price,
        name: productData.name,
      });
      await cartItem.save();
    }
    cart.totalAmount += productData.price;
    await cart.save();
    res.status(201).json({
      status: "success",
      data: {
        cart,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const { productData, cart } = await dataPreparing(req, res);
    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }
    const currentCartItem = await CartItem.findOne({
      cartId: cart._id,
      productId: productData._id,
    });
    if (!currentCartItem) {
      return res.status(404).json({ error: "Cart item not found" });
    }
    if (currentCartItem.quantity === 1) {
      await currentCartItem.deleteOne();
    } else {
      currentCartItem.quantity -= 1;
      await currentCartItem.save();
    }
    cart.totalAmount -= productData.price;
    await cart.save();
    res.status(201).json({
      status: "success",
      data: {
        cart,
      },
    });
  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};
exports.removeItemFromCart = async (req, res) => {
  try {
    const { productData, cart } = await dataPreparing(req, res);
    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }
    const currentCartItem = await CartItem.findOne({
      cartId: cart._id,
      productId: productData._id,
    });
    if (!currentCartItem) {
      return res.status(404).json({ error: "Cart item not found" });
    }
    await currentCartItem.deleteOne();
    cart.totalAmount -= productData.price * currentCartItem.quantity;
    await cart.save();
    res.status(201).json({
      status: "success",
      data: {
        cart,
      },
    });
  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};
exports.deleteCart = async (req, res) => {
  const userId = req.params.id || req.user._id;
  try {
    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }
  await CartItem.deleteMany({ cartId: cart._id });
  await cart.deleteOne();
  return res.status(201).json({
    status: "success",
    data: {
      message: "Cart deleted",
    },
  });
  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

exports.getCartById = async (req, res) => {
  try {
    const userId = req.params.id || req.user._id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    const cart = await Cart.findOne({ userId }).populate(
      "userId",
      "firstName lastName"
    );
    if (!cart) {
      return res.status(404).json({ error: "Cart not found" });
    }
    const cartItems = await CartItem.find({ cartId: cart._id });
    if (!cartItems) {
      return res.status(201).json({ message: "Cart is empty", data: { cart } });
    }
    res.status(200).json({
      status: "success",
      data: {
        cart,
        cartItems,
      },
    });
  } catch (error) {
    return res.status(500).json({
      status: "error",
      message: error.message,
    });
  }
};

const dataPreparing = async (req, res) => {
  const userId = req.user._id;
  const productId = req.params.id;

  const productData = await Product.findById(productId);
  if (
    !productData ||
    !productData.isActive ||
    productData.approvalStatus !== "approved"
  ) {
    return res.status(404).json({ error: "Product is not available" });
  }
  let cart = await Cart.findOne({ userId });
  return { productData, cart };
};
