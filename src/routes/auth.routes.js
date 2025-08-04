const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const {protect } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

router.post('/signup', upload.single('profileImage'), authController.signup);
router.post('/login', authController.login);
router.post('/logout',  authController.logout); 

//for frontend
router.get('/role', protect, authController.checkRole);

module.exports = router;
