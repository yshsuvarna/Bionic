import React, { useState } from 'react';
import FileUpload from './components/FileUpload';
import ProgressBar from './components/ProgressBar';
import DownloadButton from './components/DownloadButton';
import Header from './components/Header';

function App() {
  const [uploadStatus, setUploadStatus] = useState('idle'); // 'idle', 'uploading', 'processing', 'completed', 'error'
  const [progress, setProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState(null);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');

  const handleUploadStart = () => {
    setUploadStatus('uploading');
    setProgress(0);
    setError('');
    setDownloadUrl(null);
  };

  const handleProgress = (progressValue) => {
    setProgress(progressValue);
  };

  const handleProcessingStart = () => {
    setUploadStatus('processing');
    setProgress(50);
  };

  const handleSuccess = (fileUrl, originalFileName) => {
    setUploadStatus('completed');
    setProgress(100);
    setDownloadUrl(fileUrl);
    setFileName(originalFileName);
  };

  const handleError = (errorMessage) => {
    setUploadStatus('error');
    setError(errorMessage);
    setProgress(0);
  };

  const handleReset = () => {
    setUploadStatus('idle');
    setProgress(0);
    setDownloadUrl(null);
    setFileName('');
    setError('');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Bionic Text Converter
            </h1>
            <p className="text-lg text-gray-600 mb-2">
              Transform your documents into Bionic Text format for faster reading
            </p>
            <p className="text-sm text-gray-500">
              Supports .txt, .pdf, .docx, and .epub files
            </p>
          </div>

          <div className="card p-8">
            {uploadStatus === 'idle' && (
              <FileUpload
                onUploadStart={handleUploadStart}
                onProgress={handleProgress}
                onProcessingStart={handleProcessingStart}
                onSuccess={handleSuccess}
                onError={handleError}
              />
            )}

            {(uploadStatus === 'uploading' || uploadStatus === 'processing') && (
              <div className="text-center">
                <ProgressBar 
                  progress={progress} 
                  status={uploadStatus}
                />
                <p className="text-gray-600 mt-4">
                  {uploadStatus === 'uploading' ? 'Uploading file...' : 'Converting to Bionic Text...'}
                </p>
              </div>
            )}

            {uploadStatus === 'completed' && downloadUrl && (
              <div className="text-center">
                <div className="mb-6">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Conversion Complete!
                  </h3>
                  <p className="text-gray-600">
                    Your file has been successfully converted to Bionic Text format.
                  </p>
                </div>
                
                <DownloadButton 
                  downloadUrl={downloadUrl}
                  fileName={fileName}
                />
                
                <button
                  onClick={handleReset}
                  className="btn-secondary mt-4"
                >
                  Convert Another File
                </button>
              </div>
            )}

            {uploadStatus === 'error' && (
              <div className="text-center">
                <div className="mb-6">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Conversion Failed
                  </h3>
                  <p className="text-red-600 mb-4">
                    {error}
                  </p>
                </div>
                
                <button
                  onClick={handleReset}
                  className="btn-primary"
                >
                  Try Again
                </button>
              </div>
            )}
          </div>

          <div className="mt-8 text-center">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">
                What is Bionic Text?
              </h3>
              <p className="text-blue-800 text-sm leading-relaxed">
                Bionic Text is a reading enhancement technique that bolds the first portion of each word. 
                This helps your brain process text faster by guiding your eyes to the most important parts of each word, 
                improving reading speed and comprehension.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
