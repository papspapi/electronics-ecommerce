import React, { useEffect, useState } from 'react'
import client from '../api/client'

export default function CartPage(){
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  useEffect(()=>{ load() }, [])
  async function load(){
    setLoading(true)
    try{ const res = await client.get('/cart'); setItems(res.data || []) } catch(e){ console.warn(e); setItems([]) }
    setLoading(false)
  }

  // Optimistic remove
  async function remove(id:number){
    const prev = items.slice()
    setItems(items.filter(i=>i.id!==id))
    try{ await client.delete(`/cart/${id}`) }catch(e){ console.warn(e); setItems(prev); alert('Remove failed') }
  }

  // Optimistic update quantity
  function updateLocalQty(id:number, qty:number){
    setItems(prev => prev.map(i => i.id===id ? { ...i, quantity: qty } : i))
  }

  async function changeQty(id:number, qty:number){
    if (qty < 1) return
    const prev = items.slice()
    updateLocalQty(id, qty)
    try{ await client.put(`/cart/${id}`, { quantity: qty }) }catch(e){ console.warn(e); setItems(prev); alert('Update quantity failed') }
  }

  const subtotal = items.reduce((s, it)=> s + ((it.price||0) * (it.quantity||it.qty||1)), 0)

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-xl font-semibold mb-4">Your Cart</h2>
      {loading && <div className="text-sm text-gray-500 mb-4">Loading...</div>}
      {items.length===0 && !loading && <div className="text-gray-600">Cart is empty</div>}
      <div className="space-y-4">
        {items.map(it=> (
          <div key={it.id} className="p-4 bg-white rounded shadow grid grid-cols-4 gap-4 items-center">
            <div className="col-span-2">
              <div className="font-medium">{it.productName || it.name}</div>
              <div className="text-sm text-gray-500">${it.price} each</div>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-2 py-1 border rounded" onClick={()=>changeQty(it.id, (it.quantity||it.qty||1)-1)}>-</button>
              <input className="w-12 text-center border rounded" value={it.quantity||it.qty||1} onChange={e=>{
                const v = parseInt(e.target.value||'0', 10)
                if (!Number.isNaN(v)) updateLocalQty(it.id, v)
              }} onBlur={e=>{
                const v = parseInt(e.target.value||'0', 10)
                if (!Number.isNaN(v)) changeQty(it.id, v)
              }} />
              <button className="px-2 py-1 border rounded" onClick={()=>changeQty(it.id, (it.quantity||it.qty||1)+1)}>+</button>
            </div>
            <div className="text-right">
              <div className="font-semibold">${((it.price||0) * (it.quantity||it.qty||1)).toFixed(2)}</div>
              <div className="text-sm mt-2">
                <button className="text-sm text-red-600" onClick={()=>remove(it.id)}>Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-white rounded shadow flex justify-between items-center">
        <div>
          <div className="text-sm text-gray-600">Subtotal</div>
          <div className="text-2xl font-bold">${subtotal.toFixed(2)}</div>
        </div>
        <div>
          <button className="px-4 py-2 bg-green-600 text-white rounded" onClick={()=>alert('Checkout placeholder')}>Proceed to checkout</button>
        </div>
      </div>
    </div>
  )
}
