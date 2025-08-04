const express = require('express');
const router = express.Router();
const tagController = require('../controllers/tag.controller');
const { protect, restrictTo } = require('../middlewares/auth');

router.get('/', tagController.getAllTags);
//only seller create the tag 
router.post('/',protect,restrictTo('seller'),tagController.createTag);

module.exports = router;
