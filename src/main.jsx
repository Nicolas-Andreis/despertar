import React from 'react';
import ReactDOM from 'react-dom/client';

import './styles/fuentes.css'; // Poppins: subset latin, pesos 300 a 700

import './styles/tokens.css';
import './styles/base.css';
import App from './App.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
