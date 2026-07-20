import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './renderer.css';

const container = document.getElementById('nexus-root');
if (container) {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
} else {
  console.error('Nexus Root container (#nexus-root) not found in DOM.');
}
