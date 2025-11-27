import React, { useState } from 'react';
import './UploadSection.css';

function UploadSection({ onConvert, loading }) {
  const [file, setFile] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [inputMode, setInputMode] = useState('upload'); // 'upload' or 'text'

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      if (!projectTitle) {
        setProjectTitle(selectedFile.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('user_id', 'demo-user');
    formData.append('project_title', projectTitle || 'Untitled Project');

    if (inputMode === 'upload' && file) {
      formData.append('file', file);
      formData.append('prompt', '');
    } else if (inputMode === 'text' && prompt) {
      formData.append('prompt', prompt);
    } else {
      alert('Please provide either a file or a text description');
      return;
    }

    onConvert(formData);
  };

  const loadExample = (examplePrompt) => {
    setInputMode('text');
    setPrompt(examplePrompt);
    setProjectTitle(examplePrompt.split(' ').slice(0, 3).join(' '));
  };

  return (
    <div className="upload-section">
      <h2>New Project</h2>

      <div className="mode-selector">
        <button
          className={`mode-btn ${inputMode === 'upload' ? 'active' : ''}`}
          onClick={() => setInputMode('upload')}
        >
          📸 Upload Photo
        </button>
        <button
          className={`mode-btn ${inputMode === 'text' ? 'active' : ''}`}
          onClick={() => setInputMode('text')}
        >
          ✍️ Text Description
        </button>
      </div>

      <form onSubmit={handleSubmit} className="upload-form">
        <div className="form-group">
          <label>Project Title</label>
          <input
            type="text"
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            placeholder="My Circuit"
            className="input"
          />
        </div>

        {inputMode === 'upload' ? (
          <div className="form-group">
            <label className="file-label">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="file-input"
              />
              <span className="file-button">
                {file ? `✓ ${file.name}` : '📁 Choose Image'}
              </span>
            </label>
          </div>
        ) : (
          <div className="form-group">
            <label>Circuit Description</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your circuit... e.g., 'Make a 555 timer that blinks an LED once per second'"
              rows={4}
              className="textarea"
            />
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading || (inputMode === 'upload' ? !file : !prompt)}
        >
          {loading ? '⚡ Converting...' : '⚡ Convert to Circuit'}
        </button>
      </form>

      <div className="examples-quick">
        <h3>Quick Examples</h3>
        <button
          className="example-btn"
          onClick={() => loadExample('Make a 555 timer that blinks an LED once per second')}
        >
          555 Timer LED Blink
        </button>
        <button
          className="example-btn"
          onClick={() => loadExample('Design a voltage divider that halves 9V')}
        >
          Voltage Divider
        </button>
        <button
          className="example-btn"
          onClick={() => loadExample('Create a simple RC low-pass filter')}
        >
          RC Low-Pass Filter
        </button>
      </div>
    </div>
  );
}

export default UploadSection;
