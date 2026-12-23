import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import SetupNotice from './pages/SetupNotice.jsx';
import { firebaseReady } from './services/firebase.js';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {firebaseReady ? (
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    ) : (
      <SetupNotice />
    )}
  </React.StrictMode>,
);
