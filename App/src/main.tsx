import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import OrganizerApp from './organizerApp'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <OrganizerApp />
  </StrictMode>,
)
