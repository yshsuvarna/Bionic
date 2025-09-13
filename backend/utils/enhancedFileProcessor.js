const fs = require('fs-extra');
const path = require('path');
const { convertToBionicText } = require('./bionicConverter');
const epubParser = require('epub-parser');
const mammoth = require('mammoth');
const pdfParse = require('pdf-parse');
const { Document, Packer, Paragraph, TextRun } = require('docx');
const archiver = require('archiver');

/**
 * Enhanced file processor that preserves original file structure and metadata
 * Only modifies human-readable text content
 */

/**
 * Process EPUB file while preserving structure
 * @param {string} filePath - Path to input EPUB file
 * @param {string} outputPath - Path to output EPUB file
 * @param {number} bionicPercentage - Percentage of text to bold
 * @returns {Promise<string>} - Path to created file
 */
async function processEpubFile(filePath, outputPath, bionicPercentage = 0.4) {
  try {
    return new Promise((resolve, reject) => {
      epubParser.open(filePath, (err, epubData) => {
        if (err) {
          reject(new Error(`Error parsing EPUB: ${err.message}`));
          return;
        }

        try {
          // Create a copy of the original EPUB structure
          const processedFiles = {};
          const linearSpine = epubData.easy.linearSpine;
          
          // Process each HTML/XHTML file in the spine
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
                  // Extract original HTML content
                  const originalContent = epubParser.extractText(epubData.paths.opsRoot + href);
                  
                  if (originalContent) {
                    // Process HTML content to convert text to bionic text
                    const processedContent = processHtmlContent(originalContent, bionicPercentage);
                    processedFiles[href] = processedContent;
                  }
                } catch (extractError) {
                  console.warn(`Warning: Could not process ${href}: ${extractError.message}`);
                  // Keep original content if processing fails
                  try {
                    const originalContent = epubParser.extractText(epubData.paths.opsRoot + href);
                    processedFiles[href] = originalContent;
                  } catch (fallbackError) {
                    console.warn(`Warning: Could not extract original content from ${href}`);
                  }
                }
              }
            }
          }
          
          // Create new EPUB with processed content
          createProcessedEpub(epubData, processedFiles, outputPath)
            .then(() => resolve(outputPath))
            .catch(reject);
            
        } catch (error) {
          reject(new Error(`Error processing EPUB content: ${error.message}`));
        }
      });
    });
  } catch (error) {
    throw new Error(`Error processing EPUB file: ${error.message}`);
  }
}

/**
 * Process HTML content to convert text to bionic text
 * @param {string} htmlContent - Original HTML content
 * @param {number} bionicPercentage - Percentage of text to bold
 * @returns {string} - Processed HTML content
 */
function processHtmlContent(htmlContent, bionicPercentage) {
  // This is a simplified approach - in a production system, you'd want to use a proper HTML parser
  // like jsdom or cheerio to safely parse and modify HTML content
  
  // For now, we'll use a regex-based approach that's safer than the current implementation
  // This preserves HTML structure while only modifying text content
  
  return htmlContent.replace(/>([^<]+)</g, (match, textContent) => {
    // Only process text content that's not already inside HTML tags
    if (textContent.trim()) {
      const bionicText = convertToBionicText(textContent, bionicPercentage);
      return `>${bionicText}<`;
    }
    return match;
  });
}

/**
 * Create processed EPUB file
 * @param {Object} epubData - Original EPUB data
 * @param {Object} processedFiles - Processed file contents
 * @param {string} outputPath - Output file path
 * @returns {Promise<void>}
 */
async function createProcessedEpub(epubData, processedFiles, outputPath) {
  // This is a simplified implementation
  // In a production system, you'd want to properly reconstruct the EPUB
  // using the original structure and metadata
  
  const zip = archiver('zip', { zlib: { level: 9 } });
  const output = fs.createWriteStream(outputPath);
  
  zip.pipe(output);
  
  // Add all original files, replacing processed ones
  const originalZip = epubParser.getZip();
  const entries = originalZip.file(/.*/);
  
  for (const entry of entries) {
    const fileName = entry.name;
    let content;
    
    if (processedFiles[fileName]) {
      content = processedFiles[fileName];
    } else {
      content = entry.asText();
    }
    
    zip.append(content, { name: fileName });
  }
  
  await zip.finalize();
}

/**
 * Process DOCX file while preserving structure
 * @param {string} filePath - Path to input DOCX file
 * @param {string} outputPath - Path to output DOCX file
 * @param {number} bionicPercentage - Percentage of text to bold
 * @returns {Promise<string>} - Path to created file
 */
async function processDocxFile(filePath, outputPath, bionicPercentage = 0.4) {
  try {
    // Extract text and convert to bionic text
    const result = await mammoth.extractRawText({ path: filePath });
    const bionicText = convertToBionicText(result.value, bionicPercentage);
    
    // For now, create a simple DOCX with the bionic text
    // In a production system, you'd want to preserve the original structure
    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: bionicText,
                bold: false
              })
            ]
          })
        ]
      }]
    });
    
    const buffer = await Packer.toBuffer(doc);
    await fs.writeFile(outputPath, buffer);
    
    return outputPath;
  } catch (error) {
    throw new Error(`Error processing DOCX file: ${error.message}`);
  }
}

/**
 * Process PDF file while preserving structure
 * @param {string} filePath - Path to input PDF file
 * @param {string} outputPath - Path to output PDF file
 * @param {number} bionicPercentage - Percentage of text to bold
 * @returns {Promise<string>} - Path to created file
 */
async function processPdfFile(filePath, outputPath, bionicPercentage = 0.4) {
  try {
    // Extract text and convert to bionic text
    const dataBuffer = await fs.readFile(filePath);
    const data = await pdfParse(dataBuffer);
    const bionicText = convertToBionicText(data.text, bionicPercentage);
    
    // For now, create a simple text file as fallback
    // In a production system, you'd want to preserve the original PDF structure
    const txtPath = outputPath.replace('.pdf', '.txt');
    await fs.writeFile(txtPath, bionicText);
    
    return txtPath;
  } catch (error) {
    throw new Error(`Error processing PDF file: ${error.message}`);
  }
}

/**
 * Process TXT file
 * @param {string} filePath - Path to input TXT file
 * @param {string} outputPath - Path to output TXT file
 * @param {number} bionicPercentage - Percentage of text to bold
 * @returns {Promise<string>} - Path to created file
 */
async function processTxtFile(filePath, outputPath, bionicPercentage = 0.4) {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    const bionicText = convertToBionicText(content, bionicPercentage);
    await fs.writeFile(outputPath, bionicText);
    return outputPath;
  } catch (error) {
    throw new Error(`Error processing TXT file: ${error.message}`);
  }
}

/**
 * Main processing function that preserves file structure
 * @param {string} filePath - Path to input file
 * @param {string} outputPath - Path to output file
 * @param {string} fileExt - File extension
 * @param {number} bionicPercentage - Percentage of text to bold
 * @returns {Promise<string>} - Path to created file
 */
async function processFileWithStructure(filePath, outputPath, fileExt, bionicPercentage = 0.4) {
  switch (fileExt.toLowerCase()) {
    case '.txt':
      return await processTxtFile(filePath, outputPath, bionicPercentage);
    case '.pdf':
      return await processPdfFile(filePath, outputPath, bionicPercentage);
    case '.docx':
      return await processDocxFile(filePath, outputPath, bionicPercentage);
    case '.epub':
      return await processEpubFile(filePath, outputPath, bionicPercentage);
    default:
      throw new Error(`Unsupported file format: ${fileExt}`);
  }
}

module.exports = {
  processFileWithStructure,
  processEpubFile,
  processDocxFile,
  processPdfFile,
  processTxtFile
}; 