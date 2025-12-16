// src/api/cloudinaryApi.js

// Ganti YOUR_CLOUD_NAME dengan nama cloudinary Anda
// Contoh: jika URL Anda adalah https://res.cloudinary.com/demo/image/upload
// maka cloud_name Anda adalah "demo"

const CLOUDINARY_URL = 'https://api.cloudinary.com/v1_1/d1tgzj3yn/upload'; // Ganti d1tgzj3yn dengan cloud_name Anda
const UPLOAD_PRESET = 'waste_upload'; // Pastikan upload preset sudah dibuat di Cloudinary Dashboard
const API_KEY = '244735957838434';

export const uploadImageToCloudinary = async (file) => {
  try {
    // Validasi file
    if (!file) {
      throw new Error('File tidak ditemukan');
    }

    // Validasi ukuran file (maks 5MB)
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('File terlalu besar. Maksimal 5MB');
    }

    // Validasi tipe file
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      throw new Error('Format file tidak didukung. Gunakan JPG, PNG, atau GIF');
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', UPLOAD_PRESET);
    formData.append('api_key', API_KEY);
    // Optional: tambahkan timestamp untuk unique filename
    formData.append('timestamp', Math.round((new Date()).getTime() / 1000));
    
    console.log("Uploading to Cloudinary...");

    const response = await fetch(CLOUDINARY_URL, {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error('Cloudinary response error:', errorData);
      throw new Error(`Upload gagal: ${errorData.error?.message || 'Unknown error'}`);
    }
    
    const data = await response.json();
    console.log('Upload success:', data);
    return data.secure_url;
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw new Error(`Upload gagal: ${error.message}`);
  }
};

// Fungsi untuk delete image dari Cloudinary
export const deleteImageFromCloudinary = async (publicId) => {
  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/d1tgzj3yn/image/destroy`, // Ganti d1tgzj3yn
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          public_id: publicId,
          api_key: API_KEY,
          timestamp: Math.round((new Date()).getTime() / 1000),
          signature: '' // Generate signature jika diperlukan
        })
      }
    );
    
    return await response.json();
  } catch (error) {
    console.error('Error deleting image:', error);
    throw error;
  }
};