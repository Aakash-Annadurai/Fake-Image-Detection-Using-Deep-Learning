import { useState } from 'react';
import DropZone from './components/DropZone';
import ImagePreview from './components/ImagePreview';
import ResultCard from './components/ResultCard';
import './App.css';

const API_URL = 'http://127.0.0.1:8000/predict/';

function App() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileSelect = (selectedFile) => {
    setFile(selectedFile);
    setResult(null);
    setError('');
  };

  const handleClear = () => {
    setFile(null);
    setResult(null);
    setError('');
  };

  const handleAnalyze = async () => {
    if (!file) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(API_URL, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error('Prediction failed:', err);
      if (err instanceof TypeError) {
        setError('Could not reach the server. Is the FastAPI backend running on port 8000?');
      } else {
        setError(`Analysis failed: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      {/* Floating decorative blobs */}
      <div className="app__blob app__blob--1" aria-hidden="true" />
      <div className="app__blob app__blob--2" aria-hidden="true" />
      <div className="app__blob app__blob--3" aria-hidden="true" />

      {/* Header */}
      <header className="header" id="app-header">
        <div className="header__logo-wrapper">
          <h1 className="header__logo">
            Fake Image Detector
          </h1>
        </div>
        <p className="header__tagline">
          Is it real or AI-generated? Drop an image and find out!
        </p>
      </header>

      {/* Main Content */}
      <main className="main">
        {/* Upload Section */}
        <section className="upload-section" id="upload-section">
          <div className="upload-section__card">
            {!file ? (
              <DropZone onFileSelect={handleFileSelect} disabled={loading} />
            ) : (
              <div className="upload-section__preview-area">
                <ImagePreview file={file} onClear={loading ? null : handleClear} />

                <button
                  className={`analyze-btn ${loading ? 'analyze-btn--loading' : ''}`}
                  onClick={handleAnalyze}
                  disabled={loading}
                  id="analyze-button"
                >
                  {loading ? (
                    <>
                      <span className="analyze-btn__spinner" aria-hidden="true" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <span className="analyze-btn__icon" aria-hidden="true"></span>
                      Analyze Image
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Error Display */}
        {error && (
          <div className="error-banner" role="alert" id="error-banner">
            <span className="error-banner__icon">😵</span>
            <p className="error-banner__text">{error}</p>
            <button className="error-banner__dismiss" onClick={() => setError('')}>✕</button>
          </div>
        )}

        {/* Result Section */}
        {result && (
          <section className="result-section" id="result-section">
            <ResultCard result={result.result} confidence={result.confidence} />
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="footer" id="app-footer">
        <p className="footer__text">
         Powered by VGG16 + CIFAKE
        </p>
      </footer>
    </div>
  );
}

export default App;
