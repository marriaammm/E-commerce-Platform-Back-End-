const User = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cloudinary = require('../config/cloudinary');


const createSendCookie = async (user, statusCode, res) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "2h",
    });
    const cookieOption = {
      expires: new Date(Date.now() + 2 * 60 * 60 * 1000),
      httpOnly: true
    }
    if(process.env.Node_env === 'production' ){
      cookieOption.secure = true
    }
    res.cookie('jwt', token, cookieOption)
    res.status(statusCode).json({
    status: 'success',
    data: {token: token,role: user.role}
  })
}
const signup = async (req, res) => {
  const {
      firstName,
      lastName,
      phoneNumber,
      email,
      password,
      addresses: addressesRaw,
      sellerInfo,
      role,
      confirmPassword,
    } = req.body;
    checkPasswordConfirmation(res,password, confirmPassword)
  const currentuser = await User.findOne({ email });
  if (currentuser) {
    return res.status(400).json({ error: "User already exists" });
  }

  if(role === "admin"){
    const existingAdmins = await User.findOne({ role: "admin" });
    if (existingAdmins) {
      return res.status(400).json({ error: "Admin already exists" });
    }
  }

  let parsedAddresses = [];
    if (addressesRaw) {
      try {
        parsedAddresses = JSON.parse(addressesRaw);
      } catch (err) {
        return res.status(400).json({ error: "Invalid JSON in addresses" });
      }
    }

  const hashedPassword = await bcrypt.hash(password, 10);
  let profileImageUrl = null;
    if (req.file) {
      const base64 = req.file.buffer.toString("base64");
      const dataUri = `data:${req.file.mimetype};base64,${base64}`;
      const uploadRes = await cloudinary.uploader.upload(dataUri, {
        folder: "profiles",
        resource_type: "image",
      });
      profileImageUrl = uploadRes.secure_url;
    }

  try {
    if (role == "seller") {
      await User.create({
        firstName,
        lastName,
        phoneNumber,
        addresses: parsedAddresses,
        profileImage: profileImageUrl,
        email,
        password: hashedPassword,
        role,
        sellerInfo,
      });
    } else {
      await User.create({
        firstName,
        lastName,
        phoneNumber,
        addresses: parsedAddresses,
        profileImage: profileImageUrl,
        email,
        password: hashedPassword,
        role,
        isVerified: role === 'client' ? true : false,
      });
    }
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: err });
  }
  res.status(201).json({ message: "User created successfully" });
};

const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "invalid creditials!" });
  }
  try {
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password)) || !user.isVerified || !user.isActive) {
      return res.status(400).json({ error: "invalid creditials!" });
    }
    createSendCookie(user, 200, res);
  } catch (err) {
    return res.status(500).json({ error: "Internal server error" });
  }
};
const checkRole = async (req, res) => {
  return res.status(200).json({
    status: 'success',
    data: { role: req.user.role }
  })
}
const logout = async (req, res) => {
  res.cookie('jwt', 'GoodBye', {
    expires: new Date(Date.now() + 30 * 1000),
    httpOnly: true
  })
  res.status(200).json({
    status: 'success',
    data: { token: 'GoodBye' }
  })}

const checkPasswordConfirmation = (res,password, confirmPassword) =>{
  if(password !== confirmPassword){
    return res.status(400).json({ error: "Password doesn't match" });
  }
  return true
}
module.exports = { signup, login, logout, checkRole };
