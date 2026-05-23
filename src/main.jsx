import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import './styles/mobile.css'
import App from './App.jsx'

// Restore theme before first paint
try {
  const t = localStorage.getItem('sustainify-theme')
  if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t)
  else document.documentElement.setAttribute('data-theme', 'dark')
} catch (e) {
  document.documentElement.setAttribute('data-theme', 'dark')
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
