import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import client from '../api/client'

export default function ProductPage(){
  const { id } = useParams()
  const [product, setProduct] = useState<any>(null)
  useEffect(()=>{ if (id) load() }, [id])
  async function load(){
    try{ const res = await client.get(`/products/${id}`); setProduct(res.data) } catch(e){ console.error(e) }
  }

  if (!product) return <div className="p-6">Loading...</div>
  return (
    <div className="max-w-4xl mx-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-gray-100 p-4 flex items-center justify-center"><img src={product.image||'/uploads/placeholder.png'} alt={product.name} className="object-contain max-h-96"/></div>
      <div>
        <h1 className="text-2xl font-bold mb-2">{product.name}</h1>
        <div className="text-indigo-600 font-bold text-xl mb-4">${product.price}</div>
        <p className="text-sm text-gray-700 mb-4">{product.description}</p>
        <button className="px-4 py-2 bg-indigo-600 text-white rounded" onClick={async ()=>{
          // add to server-side cart if logged in, else fallback to client
          try{ await client.post('/cart', { productId: product.id, quantity: 1 }); alert('Added to cart') } catch(e){ alert('Add to cart failed') }
        }}>Add to cart</button>
      </div>
    </div>
  )
}
