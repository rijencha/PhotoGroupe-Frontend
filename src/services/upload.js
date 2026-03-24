const UPLOAD_API_URL = 'http://localhost:4001/upload';

/**
 * Uploads an image file to the image server.
 * @param {File} imageFile - The image file to upload.
 * @returns {Promise<string>} The URL of the uploaded image.
 */
export const uploadImage = async (imageFile) => {
    const formData = new FormData();
    formData.append('image', imageFile);

    const response = await fetch(UPLOAD_API_URL, {
        method: 'POST',
        body: formData,
    });

    if (!response.ok) {
        throw new Error('Image upload failed.');
    }

    const data = await response.json();
    return data.url;
};