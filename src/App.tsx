
import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Objectifs from './pages/Objectifs'
import Wishlist from './pages/Wishlist'

function App() {
  return (
    <>
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: { 
            background: '#1a1a1a', 
            color: '#ffffff',
            border: '1px solid #7c3aed'
          },
          success: { 
            style: { 
              background: '#7c3aed',
              color: '#ffffff'
            } 
          },
          error: { 
            style: { 
              background: '#dc2626',
              color: '#ffffff'
            } 
          }
        }}
      />
      
      <Router>
        <div className="min-h-screen bg-black text-white">
          <Navbar />
          
          <main className="container mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/objectifs" element={<Objectifs />} />
              <Route path="/wishlist" element={<Wishlist />} />
            </Routes>
          </main>
        </div>
      </Router>
    </>
  )
}

export default App
