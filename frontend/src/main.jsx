import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { SitePreferencesProvider } from './context/SitePreferencesContext.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <SitePreferencesProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </SitePreferencesProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
