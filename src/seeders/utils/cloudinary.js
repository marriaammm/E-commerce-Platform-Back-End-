const fs = require('fs');
const cloudinary = require('../../config/cloudinary');

async function uploadFileToCloudinary(filePath, publicId, folder = 'profiles') {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder, public_id: publicId },
            (err, result) => (err ? reject(err) : resolve(result.secure_url))
        );
        fs.createReadStream(filePath).pipe(stream);
    });
}

module.exports = { uploadFileToCloudinary };
