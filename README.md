# Bionic Text Converter

A full-stack web application that converts uploaded text files (`.epub`, `.docx`, `.txt`, `.pdf`) into **Bionic Text** format for faster reading. Bionic Text bolds the first portion of each word to help your brain process text more efficiently.

## Features

- **Multi-format Support**: Upload `.txt`, `.pdf`, `.docx`, and `.epub` files
- **Format Preservation**: Maintains original file format (PDF stays PDF, EPUB stays EPUB, etc.)
- **Customizable Bionic Percentage**: Adjustable slider from 10% to 90% bold text
- **Live Preview**: See how your text will look before conversion
- **Drag & Drop Interface**: Modern, intuitive file upload experience
- **Progress Tracking**: Real-time upload and conversion progress
- **File Download**: Get your converted file in the same format
- **Error Handling**: Graceful handling of unsupported formats and corrupt files
- **Responsive Design**: Works on desktop and mobile devices

## What is Bionic Text?

Bionic Text is a reading enhancement technique that bolds the first portion of each word. This helps your brain process text faster by guiding your eyes to the most important parts of each word, improving reading speed and comprehension.

## Project Structure

```
bionic-text-converter/
├── frontend/                 # React frontend application
│   ├── public/
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── FileUpload.js
│   │   │   ├── ProgressBar.js
│   │   │   ├── DownloadButton.js
│   │   │   └── Header.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   ├── tailwind.config.js
│   └── postcss.config.js
├── backend/                  # Node.js backend server
│   ├── utils/               # Utility functions
│   │   ├── bionicConverter.js
│   │   ├── fileExtractor.js
│   │   └── fileCreator.js
│   ├── uploads/             # Temporary upload directory
│   ├── output/              # Temporary output directory
│   ├── server.js
│   └── package.json
├── package.json             # Root package.json for scripts
└── README.md
```

## Prerequisites

- **Node.js** (version 14 or higher)
- **npm** (comes with Node.js)

## Installation & Setup

### 1. Clone or Download the Project

```bash
# If you have git
git clone <repository-url>
cd bionic-text-converter

# Or download and extract the ZIP file, then navigate to the folder
```

### 2. Install Dependencies

Run this command from the root directory to install all dependencies:

```bash
npm run install-all
```

This will install dependencies for:
- Root project (concurrently for running both servers)
- Backend (Express, file processing libraries)
- Frontend (React, Tailwind CSS, axios)

### 3. Start the Application

#### Option A: Run Both Frontend and Backend Together
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend development server on `http://localhost:3000`

#### Option B: Run Frontend and Backend Separately

**Terminal 1 - Backend:**
```bash
npm run server
# or
cd backend && npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm run client
# or
cd frontend && npm start
```

### 4. Access the Application

Open your web browser and navigate to:
```
http://localhost:3000
```

The backend API will be available at:
```
http://localhost:5000
```

## Usage

1. **Upload a File**: 
   - Drag and drop a file onto the upload area, or
   - Click "browse" to select a file from your computer
   - Supported formats: `.txt`, `.pdf`, `.docx`, `.epub`
   - Maximum file size: 50MB

2. **Adjust Bionic Percentage**:
   - Use the slider to set how much of each word should be bolded (10% to 90%)
   - See a live preview of how your text will look
   - Default is 40% for optimal reading experience

3. **Wait for Processing**:
   - Watch the progress bar as your file uploads
   - The system will extract text and convert it to Bionic Text format

4. **Download Your File**:
   - Once conversion is complete, click "Download Converted File"
   - Your file will be saved with "_bionic" added to the filename
   - The file format will remain the same as your original file

## API Endpoints

### Health Check
```
GET /api/health
```
Returns server status.

### File Conversion
```
POST /api/convert
```
Accepts multipart/form-data with:
- `file`: The file to convert
- `bionicPercentage`: The percentage of each word to bold (0.1 to 0.9, default 0.4)

Returns the converted file for download in the same format as the original.

## Configuration

### Bionic Text Percentage
The bionic percentage can now be controlled via the UI slider (10% to 90%). The default is 40% for optimal reading experience. You can also modify the default in `backend/utils/bionicConverter.js`:

```javascript
const BOLD_PERCENTAGE = 0.4; // Default value (0.1 to 0.9)
```

### File Size Limits
Modify the file size limit in `backend/server.js`:

```javascript
limits: {
  fileSize: 50 * 1024 * 1024 // 50MB limit
}
```

## Supported File Formats

| Format | Extension | Parser Used | Output Format |
|--------|-----------|-------------|---------------|
| Plain Text | `.txt` | Native | `.txt` |
| PDF | `.pdf` | pdf-parse | `.pdf` |
| Word Document | `.docx` | mammoth | `.docx` |
| EPUB | `.epub` | epub-parser | `.epub` |

## Troubleshooting

### Common Issues

1. **"Module not found" errors**:
   ```bash
   # Make sure all dependencies are installed
   npm run install-all
   ```

2. **Port already in use**:
   - Backend runs on port 5000, frontend on port 3000
   - Kill processes using these ports or change them in the respective package.json files

3. **File upload fails**:
   - Check file size (max 50MB)
   - Ensure file format is supported
   - Check browser console for error messages

4. **Conversion fails**:
   - Some PDFs with images or complex formatting may not extract text properly
   - Corrupted files will be rejected
   - Check server logs for detailed error messages

### Development Mode

For development with auto-reload:

```bash
# Backend with nodemon
cd backend && npm run dev

# Frontend with React hot reload
cd frontend && npm start
```

## Technology Stack

### Frontend
- **React 18** - UI framework
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **React Scripts** - Build tools

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **Multer** - File upload handling
- **CORS** - Cross-origin resource sharing

### File Processing
- **mammoth** - DOCX text extraction
- **pdf-parse** - PDF text extraction
- **epub-parser** - EPUB text extraction
- **docx** - DOCX file creation

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Future Enhancements

- [x] User-configurable bold percentage via UI slider
- [x] EPUB and PDF output format support
- [x] File preview before conversion
- [ ] Batch file processing
- [ ] User accounts and file history
- [ ] API rate limiting
- [ ] Custom styling options for output files
- [ ] Advanced text processing options

---

**Happy Reading!** 📚✨
