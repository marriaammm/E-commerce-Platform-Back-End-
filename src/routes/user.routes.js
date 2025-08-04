const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { protect, restrictTo, isSelforAdmin } = require('../middlewares/auth'); 


router.use(protect); 

router.get('/', restrictTo('admin'), userController.getAllUsers);

router
.route("/:id")
.get(restrictTo('admin'),userController.getUserById)
.patch(isSelforAdmin, userController.updateUser)
.delete(restrictTo('admin'), userController.deleteUser);

module.exports = router;
