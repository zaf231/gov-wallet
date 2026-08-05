import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return

  window.addEventListener('load', () => {
    const base = import.meta.env.BASE_URL || '/'
    const swUrl = `${base}sw.js`.replace(/\/{2,}/g, '/')
    navigator.serviceWorker.register(swUrl, { scope: base }).catch(() => {
      /* SW optional — app still works without it */
    })
  })
}

registerServiceWorker()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)












