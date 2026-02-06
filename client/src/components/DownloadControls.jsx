import { useState, useRef, useEffect } from 'react';
import { AVAILABLE_FORMATS, downloadFile } from '../utils/formatters';

/**
 * Multi-format download controls with format selector dropdown
 * Supports Markdown and JSON exports with extensible architecture
 */
export default function DownloadControls({ brandIdentity, result, filename }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState('markdown');
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const handleDownload = (formatId) => {
    downloadFile(formatId, brandIdentity, result, filename);
    setSelectedFormat(formatId);
    setIsOpen(false);
  };

  const handlePrimaryClick = () => {
    // Primary button downloads in selected format (default: markdown)
    handleDownload(selectedFormat);
  };

  const toggleDropdown = (e) => {
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  const formats = Object.values(AVAILABLE_FORMATS);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Split Button */}
      <div className="flex">
        {/* Primary Download Button */}
        <button
          onClick={handlePrimaryClick}
          className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-l-lg transition-colors flex items-center gap-2"
          title={`Download as ${AVAILABLE_FORMATS[selectedFormat].label}`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Download
        </button>

        {/* Dropdown Toggle */}
        <button
          onClick={toggleDropdown}
          className="px-2 py-2 bg-white/20 hover:bg-white/30 rounded-r-lg transition-colors border-l border-white/20"
          title="Choose format"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden z-50">
          <div className="py-1">
            {formats.map((format) => (
              <button
                key={format.id}
                onClick={() => handleDownload(format.id)}
                className={`
                  w-full px-4 py-2 text-left flex items-center gap-3 transition-colors
                  ${selectedFormat === format.id
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-700 hover:bg-slate-50'
                  }
                `}
              >
                <span className="text-lg">{format.icon}</span>
                <div className="flex-1">
                  <div className="font-medium">{format.label}</div>
                  <div className="text-xs text-slate-500">{format.description}</div>
                </div>
                <span className="text-xs text-slate-400">{format.extension}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
