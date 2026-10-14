import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { config } from '../config/index.js';

let isConfigured = false;
if (
  config.cloudinary.cloudName &&
  config.cloudinary.apiKey &&
  config.cloudinary.apiSecret
) {
  cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
    secure: true,
  });
  isConfigured = true;
}

export const uploadImageBuffer = async (
  buffer: Buffer,
  folder: string = 'kalakrit/products'
): Promise<{ url: string; publicId: string }> => {
  if (!isConfigured) {
    throw new Error(
      'Cloudinary media storage service is not configured. Real image upload requires valid CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in the environment.'
    );
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (error, result: UploadApiResponse | undefined) => {
        if (error || !result) {
          reject(new Error(`Cloudinary upload failed: ${error?.message || 'Unknown upstream upload error'}`));
        } else {
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
          });
        }
      }
    );

    uploadStream.end(buffer);
  });
};
