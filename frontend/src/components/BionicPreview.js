import React from 'react';

const BionicPreview = ({ text, percentage }) => {
  // Simple bionic text conversion for preview
  const convertToBionicPreview = (text, percentage) => {
    if (!text || typeof text !== 'string') return '';
    
    const words = text.split(/(\s+|[^\w\s])/);
    
    return words.map(word => {
      if (!word || /^\s+$/.test(word) || /^[^\w\s]+$/.test(word) || word.length <= 2) {
        return word;
      }

      const boldLength = Math.ceil(word.length * percentage);
      const actualBoldLength = Math.min(boldLength, word.length - 1);
      
      if (actualBoldLength <= 0) {
        return word;
      }

      const boldPart = word.substring(0, actualBoldLength);
      const regularPart = word.substring(actualBoldLength);
      
      return (
        <React.Fragment key={Math.random()}>
          <strong>{boldPart}</strong>{regularPart}
        </React.Fragment>
      );
    });
  };

  const sampleText = "This is a sample sentence to demonstrate how bionic text will look with your selected percentage. The bold portions help guide your eyes for faster reading.";

  return (
    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
      <h4 className="text-sm font-medium text-gray-700 mb-3">Preview</h4>
      <div className="text-sm text-gray-800 leading-relaxed">
        {convertToBionicPreview(sampleText, percentage)}
      </div>
      <p className="text-xs text-gray-500 mt-2">
        This shows how your text will look with {Math.round(percentage * 100)}% bionic formatting.
      </p>
    </div>
  );
};

export default BionicPreview;
