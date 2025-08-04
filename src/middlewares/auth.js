const jwt = require("jsonwebtoken");
const User = require("../models/user.model");
const { promisify } = require("util");

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(400).json({ error: "Invalid tokin" })
  }
  const token = authHeader.split(" ")[1];
  try {
    let payload = await promisify(jwt.verify)(token, process.env.JWT_SECRET);
  if (!payload) {
    return res.status(400).json({ error: "Invalid tokin" })
  }
  // console.log(payload);
    const user = await User.findById(payload.id)
    if (!user) {
      return res.status(400).json({ error: "User not found" })
    }
    req.user = user;
    next()
  } catch (err) {
    if (err.name === "JsonWebTokenError") {
      return res.status(400).json({ error: "Token expired" })
    }
    return res.status(500).json({ error: err.message })
  }
};

const restrictTo = (...roles)=>{
    return (req, res, next)=>{
        if(!(roles.includes(req.user.role))){
            return res.status(401).json('Forbidden')
        }
      next()
    }
}

const isSelforAdmin = async(req, res, next) => {
  if (req.user.role !== 'admin' && req.user.id !== req.params.id) {
      return res.status(403).json({ message: 'Access denied' });
  }
  next();
}


module.exports = { protect, restrictTo, isSelforAdmin};
