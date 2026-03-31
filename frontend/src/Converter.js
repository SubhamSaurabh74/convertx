import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';

const FORMATS = {
  image: {
    from: ['JPG', 'PNG', 'WEBP', 'BMP', 'TIFF'],
    to:   ['JPG', 'PNG', 'WEBP', 'BMP', 'TIFF'],
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp', '.bmp', '.tiff'] },
    endpoint: '/api/convert/image'
  },
  data: {
    from: ['CSV', 'JSON', 'XLSX'],
    to:   ['CSV', 'JSON', 'XLSX', 'XML'],
    accept: {
      'text/csv': ['.csv'],
      'application/json': ['.json'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx']
    },
    endpoint: '/api/convert/data'
  }
};

const API = 'http://localhost:5000';

function Converter({ category }) {
  const [file, setFile]               = useState(null);
  const [toFormat, setToFormat]       = useState('');
  const [status, setStatus]           = useState('idle');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [error, setError]             = useState('');
  const [progress, setProgress]       = useState(0);

  const config = FORMATS[category];

  const onDrop = useCallback((accepted) => {
    if (accepted.length > 0) {
      setFile(accepted[0]);
      setStatus('idle');
      setDownloadUrl('');
      setError('');
      setProgress(0);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: config.accept,
    maxFiles: 1,
    maxSize: 100 * 1024 * 1024
  });

  const handleConvert = async () => {
    if (!file || !toFormat) return;
    setStatus('converting');
    setError('');
    setProgress(0);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('toFormat', toFormat);
    try {
      const res = await axios.post(`${API}${config.endpoint}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          const pct = Math.round((e.loaded * 100) / e.total);
          setProgress(pct);
        }
      });
      setDownloadUrl(`${API}${res.data.downloadUrl}`);
      setStatus('done');
    } catch (err) {
      setError(err.response?.data?.error || 'Conversion failed. Please try again.');
      setStatus('error');
    }
  };

  const handleReset = () => {
    setFile(null);
    setToFormat('');
    setStatus('idle');
    setDownloadUrl('');
    setError('');
    setProgress(0);
  };

  return (
    <div className="converter-card">
      <div className="format-row">
        <div className="fmt-group">
          <label className="fmt-label">Convert From</label>
          <div className="fmt-display">
            {file ? file.name.split('.').pop().toUpperCase() : config.from.join(' · ')}
          </div>
        </div>
        <div className="arrow">→</div>
        <div className="fmt-group">
          <label className="fmt-label">Convert To</label>
          <select
            className="fmt-select"
            value={toFormat}
            onChange={e => setToFormat(e.target.value)}
          >
            <option value="">Select format</option>
            {config.to.map(f => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>
      </div>

      {!file && (
        <div {...getRootProps()} className={`dropzone ${isDragActive ? 'drag' : ''}`}>
          <input {...getInputProps()} />
          <div className="drop-icon">☁️</div>
          <p className="drop-title">
            {isDragActive ? 'Drop it here!' : 'Drag & drop your file here'}
          </p>
          <p className="drop-sub">or <span className="browse">click to browse</span></p>
          <p className="drop-formats">Supports: {config.from.join(', ')}</p>
        </div>
      )}

      {file && status !== 'done' && (
        <div className="file-preview">
          <div className="file-ext">{file.name.split('.').pop().toUpperCase()}</div>
          <div className="file-info">
            <p className="file-name">{file.name}</p>
            <p className="file-size">{(file.size / 1024).toFixed(1)} KB</p>
            {status === 'converting' && (
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: progress + '%' }}></div>
              </div>
            )}
          </div>
          <button className="remove-btn" onClick={handleReset}>✕</button>
        </div>
      )}

      {error && <div className="error-box">⚠️ {error}</div>}

      {status === 'done' && downloadUrl && (
        <div className="success-box">
          <p>✅ Conversion complete!</p>
          <a href={downloadUrl} download className="download-btn">
            ⬇️ Download {toFormat} file
          </a>
          <button className="convert-again" onClick={handleReset}>Convert another file</button>
        </div>
      )}

      {file && status !== 'done' && (
        <button
          className="convert-btn"
          onClick={handleConvert}
          disabled={!toFormat || status === 'converting'}
        >
          {status === 'converting' ? `Converting... ${progress}%` : `Convert to ${toFormat || '...'}`}
        </button>
      )}
    </div>
  );
}

export default Converter;
