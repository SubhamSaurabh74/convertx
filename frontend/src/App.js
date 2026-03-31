import React, { useState } from 'react';
import Converter from './Converter';
import './App.css';

function App() {
  const [activeCategory, setActiveCategory] = useState('image');

  const categories = [
    { id: 'image', label: 'Image', icon: '🖼️' },
    { id: 'data',  label: 'Data',  icon: '📊' },
  ];

  return (
    <div className="app">
      <header className="header">
        <div className="logo">ConvertX</div>
        <p className="tagline">Convert any file. Any format. Instantly.</p>
      </header>

      <div className="categories">
        {categories.map(cat => (
          <button
            key={cat.id}
            className={`cat-btn ${activeCategory === cat.id ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat.id)}
          >
            <span>{cat.icon}</span> {cat.label}
          </button>
        ))}
      </div>

      <Converter category={activeCategory} />

      <footer className="footer">
        <p>Files are automatically deleted after 1 hour · Max 100MB</p>
      </footer>
    </div>
  );
}

export default App;
