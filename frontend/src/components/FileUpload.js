import React, { useState, useRef, useCallback } from 'react';
import axios from 'axios';
import BionicPercentageSlider from './BionicPercentageSlider';
import BionicPreview from './BionicPreview';

const FileUpload = ({ onUploadStart, onProgress, onProcessingStart, onSuccess, onError }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [bionicPercentage, setBionicPercentage] = useState(0.4);
  const fileInputRef = useRef(null);

  const allowedTypes = ['.txt', '.pdf', '.docx', '.epub'];
  const maxFileSize = 50 * 1024 * 1024; // 50MB

  const validateFile = (file) => {
    const fileExt = '.' + file.name.split('.').pop().toLowerCase();
    
    if (!allowedTypes.includes(fileExt)) {
      throw new Error('Unsupported file type. Please upload .txt, .pdf, .docx, or .epub files.');
    }
    
    if (file.size > maxFileSize) {
      throw new Error('File too large. Maximum size is 50MB.');
    }
    
    return true;
  };

  const handleFileSelect = useCallback((file) => {
    try {
      validateFile(file);
      setSelectedFile(file);
    } catch (error) {
      onError(error.message);
    }
  }, [onError]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    try {
      onUploadStart();
      
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('bionicPercentage', bionicPercentage.toString());

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        onProgress(prev => Math.min(prev + 10, 40));
      }, 200);

      onProcessingStart();
      clearInterval(progressInterval);

      const response = await axios.post('/api/convert', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        responseType: 'blob', // Important: tell axios to expect binary data
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(Math.min(percentCompleted, 40));
        },
      });

      // Create download URL from response blob
      const downloadUrl = window.URL.createObjectURL(response.data);
      
      // Get filename from Content-Disposition header or construct it
      let downloadFileName;
      const contentDisposition = response.headers['content-disposition'];
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);
        downloadFileName = filenameMatch ? filenameMatch[1] : null;
      }
      
      // Fallback to constructing filename if not found in headers
      if (!downloadFileName) {
        const originalName = selectedFile.name;
        const fileExt = '.' + originalName.split('.').pop().toLowerCase();
        const baseName = originalName.replace(fileExt, '');
        
        // All files now maintain their original format
        downloadFileName = `${baseName}_bionic${fileExt}`;
      }

      onSuccess(downloadUrl, downloadFileName);
      
    } catch (error) {
      console.error('Upload error:', error);
      
      let errorMessage = 'Upload failed. Please try again.';
      
      if (error.response) {
        // If response is a blob (file), try to read it as text for error message
        if (error.response.data instanceof Blob) {
          try {
            const text = await error.response.data.text();
            const errorData = JSON.parse(text);
            errorMessage = errorData.error || errorMessage;
          } catch (parseError) {
            errorMessage = error.response.statusText || errorMessage;
          }
        } else {
          errorMessage = error.response.data?.error || error.response.statusText || errorMessage;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      onError(errorMessage);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Drag and Drop Area */}
      <div
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-200 ${
          isDragOver
            ? 'border-primary-500 bg-primary-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.pdf,.docx,.epub"
          onChange={handleFileInputChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        
        <div className="space-y-4">
          <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          
          <div>
            <p className="text-lg font-medium text-gray-900">
              Drop your file here, or{' '}
              <span className="text-primary-600 hover:text-primary-700 cursor-pointer">
                browse
              </span>
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Supports .txt, .pdf, .docx, and .epub files (max 50MB)
            </p>
          </div>
        </div>
      </div>

      {/* Selected File Display */}
      {selectedFile && (
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-gray-900">{selectedFile.name}</p>
                <p className="text-sm text-gray-500">{formatFileSize(selectedFile.size)}</p>
              </div>
            </div>
            
            <button
              onClick={handleRemoveFile}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Bionic Percentage Slider */}
      {selectedFile && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <BionicPercentageSlider
            percentage={bionicPercentage}
            onChange={setBionicPercentage}
            disabled={false}
          />
        </div>
      )}

      {/* Bionic Text Preview */}
      {selectedFile && (
        <BionicPreview 
          text="This is a sample sentence to demonstrate how bionic text will look with your selected percentage."
          percentage={bionicPercentage}
        />
      )}

      {/* Upload Button */}
      {selectedFile && (
        <button
          onClick={handleUpload}
          className="w-full btn-primary py-3 text-lg"
        >
          Convert to Bionic Text
        </button>
      )}
    </div>
  );
};

export default FileUpload;
