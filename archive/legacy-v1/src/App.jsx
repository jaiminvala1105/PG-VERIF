import React, { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import './App.css'
import Footer from './components/Footer'

function App() {
  const location = useLocation();

  return (
    <>
      <Navbar />
      <Suspense fallback={
        <div className="min-h-screen bg-white dark:bg-black pt-32 pb-20 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      }>
        <Outlet/>
      </Suspense>
      {location.pathname !== '/pg' && <Footer />}
    </>
  )
}

export default App
