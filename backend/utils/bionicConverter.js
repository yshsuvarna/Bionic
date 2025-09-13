/**
 * Converts regular text to Bionic Text format
 * Bolds the first portion of each word to improve reading speed
 */

const BOLD_PERCENTAGE = 0.4; // 40% of each word will be bolded

/**
 * Converts text to Bionic Text format
 * @param {string} text - The input text to convert
 * @param {number} percentage - The percentage of each word to bold (0.1 to 0.9)
 * @returns {string} - The converted Bionic Text with HTML bold tags
 */
function convertToBionicText(text, percentage = BOLD_PERCENTAGE) {
  if (!text || typeof text !== 'string') {
    return '';
  }

  // Validate and clamp percentage
  const validPercentage = Math.max(0.1, Math.min(0.9, percentage));

  // Split text into words while preserving whitespace and punctuation
  const words = text.split(/(\s+|[^\w\s])/);
  
  const bionicWords = words.map(word => {
    // Skip whitespace, punctuation, and very short words
    if (!word || /^\s+$/.test(word) || /^[^\w\s]+$/.test(word) || word.length <= 2) {
      return word;
    }

    // Calculate how many characters to bold using the provided percentage
    const boldLength = Math.ceil(word.length * validPercentage);
    
    // Ensure we don't bold more than the word length
    const actualBoldLength = Math.min(boldLength, word.length - 1);
    
    // Don't bold single character words
    if (actualBoldLength <= 0) {
      return word;
    }

    // Split word into bold and regular parts
    const boldPart = word.substring(0, actualBoldLength);
    const regularPart = word.substring(actualBoldLength);
    
    // Return word with bold formatting
    return `<b>${boldPart}</b>${regularPart}`;
  });

  return bionicWords.join('');
}

/**
 * Converts Bionic Text back to plain text (removes HTML tags)
 * @param {string} bionicText - The Bionic Text with HTML tags
 * @returns {string} - Plain text without HTML tags
 */
function convertToPlainText(bionicText) {
  if (!bionicText || typeof bionicText !== 'string') {
    return '';
  }
  
  // Remove HTML bold tags
  return bionicText.replace(/<b>(.*?)<\/b>/g, '$1');
}

/**
 * Updates the bold percentage for conversion
 * @param {number} percentage - The new percentage (0.1 to 0.9)
 */
function setBoldPercentage(percentage) {
  if (percentage >= 0.1 && percentage <= 0.9) {
    BOLD_PERCENTAGE = percentage;
  }
}

/**
 * Gets the current bold percentage
 * @returns {number} - The current bold percentage
 */
function getBoldPercentage() {
  return BOLD_PERCENTAGE;
}

module.exports = {
  convertToBionicText,
  convertToPlainText,
  setBoldPercentage,
  getBoldPercentage
};
