const Tesseract = require('tesseract.js');
const path = require('path');

/**
 * Extract text from an image file using Tesseract OCR
 * @param {string} filePath - absolute path to the image
 * @returns {Promise<{text: string, confidence: number}>}
 */
const extractTextFromImage = async (filePath) => {
  try {
    const result = await Tesseract.recognize(filePath, 'eng', {
      logger: () => {} // suppress logs
    });
    return {
      text: result.data.text || '',
      ocrConfidence: Math.round(result.data.confidence || 0)
    };
  } catch (error) {
    console.error('OCR Error:', error.message);
    return { text: '', ocrConfidence: 0 };
  }
};

const extractText = async (filePath) => {
  return await extractTextFromImage(filePath);
};

module.exports = { extractText };