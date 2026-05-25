export default function ImagePreview({ file, onClear }) {
  if (!file) return null;

  const imageUrl = URL.createObjectURL(file);

  return (
    <div className="preview" id="image-preview">
      <div className="preview__card">
        <img
          src={imageUrl}
          alt="Uploaded image preview"
          className="preview__image"
          onLoad={() => URL.revokeObjectURL(imageUrl)}
        />
        <div className="preview__info">
          <p className="preview__name" title={file.name}>
            📁 {file.name}
          </p>
          <p className="preview__size">
            {(file.size / 1024).toFixed(1)} KB
          </p>
        </div>
        {onClear && (
          <button
            className="preview__clear"
            onClick={onClear}
            aria-label="Remove image"
            title="Remove image"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}
