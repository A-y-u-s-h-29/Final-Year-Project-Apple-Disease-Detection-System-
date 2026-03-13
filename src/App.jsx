import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import SingleDetection from './pages/SingleDetection'
import MultipleDetection from './pages/MultipleDetection'

function App() {
  return (
    <Router>  {/* Use only one Router - either BrowserRouter or Router */}
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/single" element={<SingleDetection />} />
            <Route path="/multiple" element={<MultipleDetection />} />
          </Routes>
        </main>
        <footer className="bg-white border-t border-gray-200 py-4">
          <div className="max-w-7xl mx-auto px-4 text-center text-gray-600 text-sm">
            <p>© 2026 Apple Disease Detection - Powered by YOLOv8 AI</p>
          </div>
        </footer>
      </div>
    </Router>
  )
}

export default App