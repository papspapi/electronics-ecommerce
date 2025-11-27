import React, { useEffect, useState } from 'react'
import client from '../api/client'
import { Link } from 'react-router-dom'

export default function Home(){
  const [products, setProducts] = useState<any[]>([])
  const [status, setStatus] = useState('')

  useEffect(()=>{ fetchProducts() }, [])

  async function fetchProducts(){
    setStatus('Loading...')
    try{
      const res = await client.get('/products')
      setProducts(res.data || [])
    }catch(e){ console.error(e); setStatus('Failed to load') }
    setStatus('')
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-4 text-sm text-gray-600">{status}</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map(p=> (
          <article key={p.id} className="bg-white p-4 rounded shadow">
            <div className="h-48 flex items-center justify-center mb-3 bg-gray-100"><img src={p.image||'/uploads/placeholder.png'} alt={p.name} className="object-contain max-h-full"/></div>
            <h3 className="font-semibold">{p.name}</h3>
            <p className="text-sm text-gray-600">{(p.description||'').substring(0,120)}</p>
            <div className="mt-3 flex items-center justify-between">
              <div className="text-indigo-600 font-bold">${p.price}</div>
              <Link to={`/product/${p.id}`} className="px-3 py-1 bg-indigo-600 text-white rounded">View</Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
