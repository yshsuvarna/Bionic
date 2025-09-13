const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs-extra');
const { processFileWithStructure } = require('./utils/enhancedFileProcessor');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
const outputDir = path.join(__dirname, 'output');
fs.ensureDirSync(uploadsDir);
fs.ensureDirSync(outputDir);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.epub', '.docx', '.pdf', '.txt'];
    const fileExt = path.extname(file.originalname).toLowerCase();
    
    if (allowedTypes.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Please upload .epub, .docx, .pdf, or .txt files.'));
    }
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Bionic Text Converter API is running' });
});

// File upload and conversion endpoint
app.post('/api/convert', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const inputPath = req.file.path;
    const originalName = req.file.originalname;
    const fileExt = path.extname(originalName).toLowerCase();
    const baseName = path.basename(originalName, fileExt);

    // Get bionic percentage from request body (default to 0.4 if not provided)
    const bionicPercentage = parseFloat(req.body.bionicPercentage) || 0.4;
    
    // Validate percentage (between 0.1 and 0.9)
    if (bionicPercentage < 0.1 || bionicPercentage > 0.9) {
      return res.status(400).json({ error: 'Bionic percentage must be between 0.1 and 0.9' });
    }

    console.log(`Processing file: ${originalName} with ${(bionicPercentage * 100).toFixed(1)}% bionic text`);

    // Process file while preserving structure
    const outputFileName = `${baseName}_bionic${fileExt}`;
    const outputPath = path.join(outputDir, outputFileName);
    
    const processedPath = await processFileWithStructure(inputPath, outputPath, fileExt, bionicPercentage);

    // Check if file exists before sending
    const fileExists = await fs.pathExists(processedPath);
    if (!fileExists) {
      throw new Error('Output file was not created successfully');
    }

    // Send the converted file
    res.download(processedPath, outputFileName, (err) => {
      if (err) {
        console.error('Error sending file:', err);
        if (!res.headersSent) {
          res.status(500).json({ error: 'Error sending file' });
        }
      }
    });

  } catch (error) {
    console.error('Conversion error:', error);
    
    // Clean up uploaded file
    if (req.file) {
      try {
        await fs.remove(req.file.path);
      } catch (cleanupError) {
        console.error('Error cleaning up uploaded file:', cleanupError);
      }
    }
    
    res.status(500).json({ error: error.message });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});
