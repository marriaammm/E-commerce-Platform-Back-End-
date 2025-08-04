const Tag = require('../models/tags.model');
const catchAsync = require('../utils/catchAsync');

exports.getAllTags = catchAsync(async (req, res, next) => {
    const tags = await Tag.find().select('_id name slug');
    res.status(200).json({
        success: true,
        count: tags.length,
        data: tags
    });
});

exports.createTag = catchAsync(async (req, res, next) => {
    const tag = await Tag.create(req.body);
    res.status(201).json({
        success: true,
        data: tag
    });
})
