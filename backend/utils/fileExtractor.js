const fs = require('fs-extra');
const path = require('path');
const mammoth = require('mammoth');
const pdfParse = require('pdf-parse');
const epubParser = require('epub-parser');

/**
 * Extracts text from various file formats
 * @param {string} filePath - Path to the file
 * @param {string} fileExt - File extension (.epub, .docx, .pdf, .txt)
 * @returns {Promise<string>} - Extracted text content
 */
async function extractTextFromFile(filePath, fileExt) {
  try {
    switch (fileExt.toLowerCase()) {
      case '.txt':
        return await extractFromTxt(filePath);
      case '.pdf':
        return await extractFromPdf(filePath);
      case '.docx':
        return await extractFromDocx(filePath);
      case '.epub':
        return await extractFromEpub(filePath);
      default:
        throw new Error(`Unsupported file format: ${fileExt}`);
    }
  } catch (error) {
    console.error(`Error extracting text from ${fileExt} file:`, error);
    throw new Error(`Failed to extract text from ${fileExt} file: ${error.message}`);
  }
}

/**
 * Extract text from plain text file
 * @param {string} filePath - Path to the .txt file
 * @returns {Promise<string>} - File content
 */
async function extractFromTxt(filePath) {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return content;
  } catch (error) {
    throw new Error(`Error reading text file: ${error.message}`);
  }
}

/**
 * Extract text from PDF file
 * @param {string} filePath - Path to the .pdf file
 * @returns {Promise<string>} - Extracted text
 */
async function extractFromPdf(filePath) {
  try {
    const dataBuffer = await fs.readFile(filePath);
    const data = await pdfParse(dataBuffer);
    return data.text;
  } catch (error) {
    throw new Error(`Error parsing PDF: ${error.message}`);
  }
}

/**
 * Extract text from DOCX file
 * @param {string} filePath - Path to the .docx file
 * @returns {Promise<string>} - Extracted text
 */
async function extractFromDocx(filePath) {
  try {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  } catch (error) {
    throw new Error(`Error parsing DOCX: ${error.message}`);
  }
}

/**
 * Extract text from EPUB file
 * @param {string} filePath - Path to the .epub file
 * @returns {Promise<string>} - Extracted text
 */
async function extractFromEpub(filePath) {
  try {
    return new Promise((resolve, reject) => {
      epubParser.open(filePath, (err, epubData) => {
        if (err) {
          reject(new Error(`Error parsing EPUB: ${err.message}`));
          return;
        }

        try {
          let fullText = '';
          
          // Get the linear spine items (chapters in reading order)
          const linearSpine = epubData.easy.linearSpine;
          
          // Extract text from each chapter in spine order
          for (const spineId in linearSpine) {
            const spineItem = linearSpine[spineId];
            if (spineItem && spineItem.item) {
              const item = spineItem.item;
              const href = item.$.href;
              const mediaType = item.$['media-type'];
              
              // Only process HTML/XHTML content
              if (mediaType === 'application/xhtml+xml' || 
                  mediaType === 'text/html' || 
                  href.endsWith('.html') || 
                  href.endsWith('.xhtml')) {
                
                try {
                  // Extract text content from the file
                  const content = epubParser.extractText(epubData.paths.opsRoot + href);
                  
                  if (content) {
                    // Remove HTML tags and get plain text
                    const textContent = content
                      .replace(/<[^>]*>/g, ' ') // Remove HTML tags
                      .replace(/\s+/g, ' ') // Normalize whitespace
                      .trim();
                    
                    fullText += textContent + '\n\n';
                  }
                } catch (extractError) {
                  console.warn(`Warning: Could not extract text from ${href}: ${extractError.message}`);
                }
              }
            }
          }
          
          resolve(fullText.trim());
        } catch (error) {
          reject(new Error(`Error processing EPUB content: ${error.message}`));
        }
      });
    });
  } catch (error) {
    throw new Error(`Error parsing EPUB: ${error.message}`);
  }
}

/**
 * Get file information
 * @param {string} filePath - Path to the file
 * @returns {Promise<Object>} - File information
 */
async function getFileInfo(filePath) {
  try {
    const stats = await fs.stat(filePath);
    return {
      size: stats.size,
      created: stats.birthtime,
      modified: stats.mtime,
      extension: path.extname(filePath).toLowerCase()
    };
  } catch (error) {
    throw new Error(`Error getting file info: ${error.message}`);
  }
}

module.exports = {
  extractTextFromFile,
  extractFromTxt,
  extractFromPdf,
  extractFromDocx,
  extractFromEpub,
  getFileInfo
};
