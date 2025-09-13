const fs = require('fs-extra');
const path = require('path');
const { Document, Packer, Paragraph, TextRun } = require('docx');
const archiver = require('archiver');
const puppeteer = require('puppeteer');
const Epub = require('epub-gen');
const PDFDocument = require('pdfkit');

/**
 * Creates output file in the same format as input
 * @param {string} bionicText - The converted Bionic Text
 * @param {string} fileName - Output file name
 * @param {string} fileExt - File extension
 * @returns {Promise<{filePath: string, actualFileName: string}>} - Path to created file and actual filename
 */
async function createOutputFile(bionicText, fileName, fileExt) {
  const outputDir = path.join(__dirname, '..', 'output');
  const outputPath = path.join(outputDir, fileName);

  try {
    switch (fileExt.toLowerCase()) {
      case '.txt':
        await createTxtFile(bionicText, outputPath);
        return { filePath: outputPath, actualFileName: fileName };
      case '.docx':
        await createDocxFile(bionicText, outputPath);
        return { filePath: outputPath, actualFileName: fileName };
      case '.pdf':
        // For PDF, try to create a PDF file with bionic text
        try {
          // Try simple PDF creation first (faster, more reliable)
          await createPdfFileSimple(bionicText, outputPath);
          return { filePath: outputPath, actualFileName: fileName };
        } catch (simpleError) {
          console.warn('Simple PDF creation failed, trying Puppeteer:', simpleError.message);
          try {
            // Fallback to Puppeteer for higher quality
            await createPdfFile(bionicText, outputPath);
            return { filePath: outputPath, actualFileName: fileName };
          } catch (puppeteerError) {
            console.warn('Puppeteer PDF creation failed, falling back to text file:', puppeteerError.message);
            // Final fallback to text file
            const txtFileName = fileName.replace('.pdf', '.txt');
            const txtPath = path.join(outputDir, txtFileName);
            await createTxtFile(bionicText, txtPath);
            return { filePath: txtPath, actualFileName: txtFileName };
          }
        }
      case '.epub':
        // For EPUB, try to create an EPUB file with bionic text
        try {
          await createEpubFile(bionicText, outputPath);
          return { filePath: outputPath, actualFileName: fileName };
        } catch (epubError) {
          console.warn('EPUB creation failed, falling back to text file:', epubError.message);
          // Fallback to text file if EPUB creation fails
          const txtFileName = fileName.replace('.epub', '.txt');
          const txtPath = path.join(outputDir, txtFileName);
          await createTxtFile(bionicText, txtPath);
          return { filePath: txtPath, actualFileName: txtFileName };
        }
      default:
        await createTxtFile(bionicText, outputPath);
        return { filePath: outputPath, actualFileName: fileName };
    }
  } catch (error) {
    console.error('Error creating output file:', error);
    throw new Error(`Failed to create output file: ${error.message}`);
  }
}

/**
 * Creates a plain text file
 * @param {string} content - File content
 * @param {string} outputPath - Output file path
 * @returns {Promise<string>} - Path to created file
 */
async function createTxtFile(content, outputPath) {
  try {
    // Convert HTML bold tags to plain text for .txt files
    const plainText = content.replace(/<b>(.*?)<\/b>/g, '$1');
    await fs.writeFile(outputPath, plainText, 'utf-8');
    return outputPath;
  } catch (error) {
    throw new Error(`Error creating text file: ${error.message}`);
  }
}

/**
 * Creates a DOCX file with Bionic Text formatting
 * @param {string} content - File content with HTML bold tags
 * @param {string} outputPath - Output file path
 * @returns {Promise<string>} - Path to created file
 */
async function createDocxFile(content, outputPath) {
  try {
    // Parse the content and create paragraphs with bold formatting
    const paragraphs = content.split('\n').map(line => {
      if (!line.trim()) {
        return new Paragraph({ children: [new TextRun({ text: '' })] });
      }

      // Parse line for bold formatting
      const runs = parseBoldText(line);
      return new Paragraph({ children: runs });
    });

    const doc = new Document({
      sections: [{
        properties: {},
        children: paragraphs
      }]
    });

    const buffer = await Packer.toBuffer(doc);
    await fs.writeFile(outputPath, buffer);
    return outputPath;
  } catch (error) {
    throw new Error(`Error creating DOCX file: ${error.message}`);
  }
}

/**
 * Parses text with HTML bold tags and creates TextRun objects
 * @param {string} text - Text with HTML bold tags
 * @returns {Array} - Array of TextRun objects
 */
function parseBoldText(text) {
  const runs = [];
  
  // Handle empty or whitespace-only text
  if (!text || !text.trim()) {
    return [new TextRun({ text: '' })];
  }

  // Split by bold tags, keeping the tags in the array
  const parts = text.split(/(<b>.*?<\/b>)/g);

  for (const part of parts) {
    if (!part) continue; // Skip empty parts
    
    if (part.startsWith('<b>') && part.endsWith('</b>')) {
      // Bold text - remove HTML tags
      const boldText = part.replace(/<\/?b>/g, '');
      if (boldText.trim()) {
        runs.push(new TextRun({ 
          text: boldText, 
          bold: true 
        }));
      }
    } else {
      // Regular text
      if (part.trim()) {
        runs.push(new TextRun({ text: part }));
      }
    }
  }

  // Ensure we always return at least one TextRun
  return runs.length > 0 ? runs : [new TextRun({ text: text || '' })];
}

/**
 * Creates a simple HTML file with Bionic Text formatting
 * @param {string} content - File content with HTML bold tags
 * @param {string} outputPath - Output file path
 * @returns {Promise<string>} - Path to created file
 */
async function createHtmlFile(content, outputPath) {
  try {
    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Bionic Text</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            color: #333;
        }
        p {
            margin-bottom: 1em;
        }
        b {
            font-weight: 700;
        }
    </style>
</head>
<body>
    <div>${content.replace(/\n/g, '<br>')}</div>
</body>
</html>`;

    await fs.writeFile(outputPath, htmlContent, 'utf-8');
    return outputPath;
  } catch (error) {
    throw new Error(`Error creating HTML file: ${error.message}`);
  }
}

/**
 * Creates a PDF file with Bionic Text formatting using PDFKit (lightweight)
 * @param {string} content - File content with HTML bold tags
 * @param {string} outputPath - Output file path
 * @returns {Promise<string>} - Path to created file
 */
async function createPdfFileSimple(content, outputPath) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument();
      const stream = fs.createWriteStream(outputPath);
      
      doc.pipe(stream);
      
      // Set up the document
      doc.fontSize(12);
      doc.font('Helvetica');
      
      // Parse content and handle bold formatting
      const lines = content.split('\n');
      
      lines.forEach((line, index) => {
        if (index > 0) {
          doc.moveDown();
        }
        
        // Parse line for bold formatting
        const parts = line.split(/(<b>.*?<\/b>)/g);
        
        parts.forEach(part => {
          if (part.startsWith('<b>') && part.endsWith('</b>')) {
            // Bold text
            const boldText = part.replace(/<\/?b>/g, '');
            doc.font('Helvetica-Bold').text(boldText, { continued: true });
            doc.font('Helvetica'); // Reset to normal font
          } else if (part.trim()) {
            // Regular text
            doc.text(part, { continued: true });
          }
        });
      });
      
      doc.end();
      
      stream.on('finish', () => {
        resolve(outputPath);
      });
      
      stream.on('error', (error) => {
        reject(error);
      });
      
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Creates a PDF file with Bionic Text formatting using Puppeteer (high quality)
 * @param {string} content - File content with HTML bold tags
 * @param {string} outputPath - Output file path
 * @returns {Promise<string>} - Path to created file
 */
async function createPdfFile(content, outputPath) {
  let browser;
  try {
    // Launch browser with optimized settings
    browser = await puppeteer.launch({ 
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu'
      ],
      timeout: 10000 // 10 second timeout for browser launch
    });
    
    const page = await browser.newPage();
    
    // Set page timeout
    page.setDefaultTimeout(15000);
    
    // Create HTML content with proper styling
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            margin: 40px;
            color: #333;
            font-size: 12pt;
        }
        p {
            margin-bottom: 1em;
        }
        b {
            font-weight: 700;
        }
    </style>
</head>
<body>
    <div>${content.replace(/\n/g, '<br>')}</div>
</body>
</html>`;

    await page.setContent(htmlContent, { waitUntil: 'networkidle0', timeout: 10000 });
    
    const pdfBuffer = await page.pdf({
      format: 'A4',
      margin: {
        top: '1in',
        right: '1in',
        bottom: '1in',
        left: '1in'
      },
      printBackground: true,
      timeout: 10000
    });
    
    await fs.writeFile(outputPath, pdfBuffer);
    return outputPath;
  } catch (error) {
    console.error('PDF creation error:', error);
    throw new Error(`Error creating PDF file: ${error.message}`);
  } finally {
    if (browser) {
      try {
        await browser.close();
      } catch (closeError) {
        console.error('Error closing browser:', closeError);
      }
    }
  }
}

/**
 * Creates an EPUB file with Bionic Text formatting
 * @param {string} content - File content with HTML bold tags
 * @param {string} outputPath - Output file path
 * @returns {Promise<string>} - Path to created file
 */
async function createEpubFile(content, outputPath) {
  try {
    // Split content into chapters (by double line breaks)
    const chapters = content.split(/\n\s*\n/).filter(chapter => chapter.trim());
    
    const epubContent = chapters.map((chapter, index) => ({
      title: `Chapter ${index + 1}`,
      data: `<h2>Chapter ${index + 1}</h2><p>${chapter.replace(/\n/g, '</p><p>')}</p>`
    }));

    const options = {
      title: 'Bionic Text Document',
      author: 'Bionic Text Converter',
      output: outputPath,
      content: epubContent,
      css: `
        body { font-family: serif; line-height: 1.6; margin: 1em; }
        h2 { color: #333; margin-top: 2em; }
        p { margin-bottom: 1em; }
        b { font-weight: bold; }
      `
    };

    const epub = new Epub(options);
    await epub.promise;
    return outputPath;
  } catch (error) {
    throw new Error(`Error creating EPUB file: ${error.message}`);
  }
}

module.exports = {
  createOutputFile,
  createTxtFile,
  createDocxFile,
  createHtmlFile,
  createPdfFile,
  createPdfFileSimple,
  createEpubFile,
  parseBoldText
};
