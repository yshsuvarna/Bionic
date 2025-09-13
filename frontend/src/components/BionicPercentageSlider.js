import React from 'react';

const BionicPercentageSlider = ({ percentage, onChange, disabled = false }) => {
  const handleSliderChange = (e) => {
    const value = parseFloat(e.target.value);
    onChange(value);
  };

  const getPercentageLabel = (value) => {
    return `${Math.round(value * 100)}%`;
  };

  const getDescription = (value) => {
    if (value <= 0.2) return 'Minimal bold - subtle enhancement';
    if (value <= 0.3) return 'Light bold - gentle guidance';
    if (value <= 0.4) return 'Moderate bold - balanced reading';
    if (value <= 0.5) return 'Strong bold - clear emphasis';
    if (value <= 0.6) return 'Heavy bold - strong guidance';
    return 'Maximum bold - intense emphasis';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700">
          Bionic Percentage
        </label>
        <span className="text-lg font-semibold text-primary-600">
          {getPercentageLabel(percentage)}
        </span>
      </div>
      
      <div className="space-y-2">
        <input
          type="range"
          min="0.1"
          max="0.9"
          step="0.05"
          value={percentage}
          onChange={handleSliderChange}
          disabled={disabled}
          className={`w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider ${
            disabled ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          style={{
            background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${(percentage - 0.1) / 0.8 * 100}%, #e5e7eb ${(percentage - 0.1) / 0.8 * 100}%, #e5e7eb 100%)`
          }}
        />
        
        <div className="flex justify-between text-xs text-gray-500">
          <span>10%</span>
          <span>50%</span>
          <span>90%</span>
        </div>
      </div>
      
      <div className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
        <p className="font-medium mb-1">Current Setting:</p>
        <p>{getDescription(percentage)}</p>
      </div>
      
      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        
        .slider::-webkit-slider-thumb:hover {
          background: #2563eb;
          transform: scale(1.1);
        }
        
        .slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        
        .slider::-moz-range-thumb:hover {
          background: #2563eb;
          transform: scale(1.1);
        }
      `}</style>
    </div>
  );
};

export default BionicPercentageSlider;
