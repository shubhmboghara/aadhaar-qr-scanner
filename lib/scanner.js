const Jimp = require('jimp');
const jsQR = require('jsqr');

/**
 * Scans an image file or buffer and extracts QR code text data
 * @param {String|Buffer} imageInput - File path or Buffer of the image
 * @returns {Promise<String>} Text data hidden inside the QR code
 */
async function scanQRCode(imageInput) {
  try {
    // Read image using Jimp
    const image = await Jimp.read(imageInput);
    const { data, width, height } = image.bitmap;

    // Decode QR code from raw pixel data
    const code = jsQR(new Uint8ClampedArray(data), width, height);

    if (!code) {
      throw new Error('No valid QR code found in the image.');
    }

    return code.data;
  } catch (error) {
    throw new Error(`QR Scanner Error: ${error.message}`);
  }
}

module.exports = { scanQRCode };