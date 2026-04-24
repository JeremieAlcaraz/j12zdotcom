import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { DemoPage } from './pages/DemoPage.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { ShopPlaygroundPage } from './pages/ShopPlaygroundPage.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/events-playground" element={<App />} />
        <Route path="/shop-playground" element={<ShopPlaygroundPage />} />
        <Route path="/demo" element={<DemoPage />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
