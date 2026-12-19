import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import App from './App.jsx'
import { ResponsiveProvider } from './contexts/ResponsiveContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ResponsiveProvider>
      <App />
    </ResponsiveProvider>
  </StrictMode>,
)
