import { useState, useRef } from 'react';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp'];

export default function DropZone({ onFileSelect, disabled }) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const validateFile = (file) => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Oops! Please upload an image file (JPG, PNG, WebP, GIF)');
      return false;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError('File too large! Maximum size is 10MB');
      return false;
    }
    setError('');
    return true;
  };

  const handleFile = (file) => {
    if (validateFile(file)) {
      onFileSelect(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (disabled) return;

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleInputChange = (e) => {
    const files = e.target.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
    // Reset so the same file can be re-selected
    e.target.value = '';
  };

  const handleClick = () => {
    if (!disabled) fileInputRef.current?.click();
  };

  return (
    <div className="dropzone-wrapper">
      <div
        id="dropzone"
        className={`dropzone ${isDragOver ? 'dropzone--active' : ''} ${disabled ? 'dropzone--disabled' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        role="button"
        tabIndex={0}
        aria-label="Upload image for analysis"
        onKeyDown={(e) => e.key === 'Enter' && handleClick()}
      >
        {/* Decorative spinning ring */}
        <div className="dropzone__ring" aria-hidden="true"></div>

        <div className="dropzone__content">
          {/* Upload cloud icon */}
          <div className="dropzone__icon" aria-hidden="true">
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M32 44V24M32 24L24 32M32 24L40 32"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M44 44H48C53.5228 44 58 39.5228 58 34C58 28.4772 53.5228 24 48 24C47.6244 24 47.2532 24.0172 46.8876 24.0508C45.0934 17.3284 39.1024 12 32 12C23.7157 12 17 18.7157 17 27C17 27.3388 17.0116 27.675 17.0344 28.0084C12.496 29.4172 9 33.7656 9 38.8C9 44.7647 13.8353 49.6 19.8 49.6H20"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <p className="dropzone__title">
            {isDragOver ? 'Drop it here!' : 'Drag & drop your image'}
          </p>
          <p className="dropzone__subtitle">
            or <span className="dropzone__browse">browse files</span>
          </p>
          <p className="dropzone__hint">
            JPG, PNG, WebP, GIF — Max 10MB
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleInputChange}
          className="dropzone__input"
          aria-hidden="true"
          tabIndex={-1}
        />
      </div>

      {error && (
        <div className="dropzone__error" role="alert">
          <span className="dropzone__error-icon">⚠️</span>
          {error}
        </div>
      )}
    </div>
  );
}
