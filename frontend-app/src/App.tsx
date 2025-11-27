import React, { useState, useEffect } from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import Home from './pages/Home'
import ProductPage from './pages/ProductPage'
import CartPage from './pages/CartPage'
import Login from './pages/Login'
import Register from './pages/Register'
import { logout } from './api/client'

export default function App(){
  const [token, setTokenState] = useState<string | null>(null)
  const navigate = useNavigate()

  useEffect(()=>{ setTokenState(localStorage.getItem('token')) }, [])

  function doLogout(){ logout(); setTokenState(null); navigate('/') }

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="bg-white shadow">
        <div className="max-w-6xl mx-auto p-4 flex justify-between items-center">
          <Link to="/" className="font-bold text-xl">ElectroShop</Link>
          <div className="space-x-4">
            <Link to="/cart" className="text-sm">Cart</Link>
            {token ? (
              <button onClick={doLogout} className="text-sm">Logout</button>
            ) : (
              <>
                <Link to="/login" className="text-sm">Login</Link>
                <Link to="/register" className="text-sm">Register</Link>
              </>
            )}
          </div>
        </div>
      </nav>
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home/>} />
          <Route path="/product/:id" element={<ProductPage/>} />
          <Route path="/cart" element={<CartPage/>} />
          <Route path="/login" element={<Login/>} />
          <Route path="/register" element={<Register/>} />
        </Routes>
      </main>
      <footer className="bg-white border-t p-4 text-center text-sm text-gray-600">ElectroShop</footer>
    </div>
  )
}
