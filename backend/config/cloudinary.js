const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Upload file to Cloudinary
const uploadToCloudinary = async (fileBuffer, originalName, mimetype) => {
  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder: 'taskmanager/attachments',
      resource_type: 'auto', // Automatically detect resource type (image, raw, video)
      public_id: `${Date.now()}-${Math.round(Math.random() * 1E9)}`,
      overwrite: false
    };

    // Add image transformations for images only
    if (mimetype.startsWith('image/')) {
      uploadOptions.transformation = [
        { width: 1000, height: 1000, crop: 'limit', quality: 'auto' }
      ];
    }
    // For non-images (documents, PDFs, etc.), Cloudinary will use 'raw' resource type automatically

    const uploadStream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve({
            url: result.secure_url,
            public_id: result.public_id,
            format: result.format,
            resource_type: result.resource_type,
            bytes: result.bytes
          });
        }
      }
    );

    uploadStream.end(fileBuffer);
  });
};

// Delete file from Cloudinary
const deleteFromCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  cloudinary,
  uploadToCloudinary,
  deleteFromCloudinary
};
