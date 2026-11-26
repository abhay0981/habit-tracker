// main.jsx - Entry point of the React application
// This is the first file that runs when the app starts

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

// Bootstrap CSS for styling
import 'bootstrap/dist/css/bootstrap.min.css'

import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* BrowserRouter wraps the entire app so React Router can work */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
