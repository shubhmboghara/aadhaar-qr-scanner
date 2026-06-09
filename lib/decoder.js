const zlib = require('zlib');

/**
 * Decodes the numeric string extracted from UIDAI Secure QR Code
 * @param {String} qrDataString - Big integer string from Aadhaar QR
 * @returns {Object} Parsed profile data
 */
function decodeAadhaarData(qrDataString) {
  try {
    // 1. Convert the big integer string back to raw bytes
    const bigNum = BigInt(qrDataString);
    let hex = bigNum.toString(16);
    
    // Ensure even length for proper hex parsing
    if (hex.length % 2 !== 0) {
      hex = '0' + hex;
    }
    
    const compressedBuffer = Buffer.from(hex, 'hex');

    // 2. Decompress using GZIP
    const decompressedBuffer = zlib.gunzipSync(compressedBuffer);

    // 3. Parse the data delimited by standard null/separator bytes
    // Note: UIDAI text fields are null-separated text fragments prior to the JPEG2000 block
    const fields = [];
    let currentIdx = 0;

    while (currentIdx < decompressedBuffer.length) {
      // Find the next delimiter byte (0x00 or text endpoints)
      let nextDelimiter = decompressedBuffer.indexOf(0x00, currentIdx);
      if (nextDelimiter === -1 || fields.length >= 7) { 
        // Stop gathering structural text if we hit the image block limit
        break; 
      }

      const fieldStr = decompressedBuffer.toString('utf8', currentIdx, nextDelimiter);
      fields.push(fieldStr);
      currentIdx = nextDelimiter + 1;
    }

    // Rough structural alignment based on standard V5 text formats
    return {
      version: fields[0] || 'Unknown',
      name: fields[1] || 'Unknown',
      dob: fields[2] || 'Unknown',
      gender: fields[3] || 'Unknown',
      maskedAadhaar: fields[4] || 'Unknown',
      // The remaining buffer segment after structural text contains the raw photo data + signature block
      hasPhotoSegment: currentIdx < decompressedBuffer.length
    };
  } catch (error) {
    throw new Error(`Data Decoding Error: ${error.message}`);
  }
}

module.exports = { decodeAadhaarData };