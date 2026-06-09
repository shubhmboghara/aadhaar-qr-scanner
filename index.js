const { scanQRCode } = require('./lib/scanner');
const { decodeAadhaarData } = require('./lib/decoder');

/**
 * Scan an Aadhaar QR code image and decode its contents entirely offline
 * @param {String|Buffer} imageInput - Path to the image file or a raw file Buffer
 * @returns {Promise<Object>} The parsed Aadhaar profile info
 */
async function scanAndDecodeAadhaar(imageInput) {
  // Step 1: Scan image to pull the numeric sequence
  const qrTextContent = await scanQRCode(imageInput);
  
  // Step 2: Decode the text sequence to clear readable text
  const profileData = decodeAadhaarData(qrTextContent);
  
  return {
    rawQrText: qrTextContent,
    profile: profileData
  };
}

module.exports = {
  scanAndDecodeAadhaar,
  scanQRCode,
  decodeAadhaarData
};