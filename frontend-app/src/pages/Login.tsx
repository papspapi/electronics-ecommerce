import React, { useState } from 'react'
import client, { setToken } from '../api/client'
import { useNavigate, Link } from 'react-router-dom'

export default function Login(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function submit(e:React.FormEvent){
    e.preventDefault()
    setLoading(true)
    try{
      const res = await client.post('/auth/login', { email, password })
      const token = res.data?.token || res.data
      if (token){ setToken(token); navigate('/') }
      else alert('Login succeeded but no token received')
    }catch(err:any){ console.error(err); alert(err?.response?.data?.message || 'Login failed') }
    setLoading(false)
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <h2 className="text-xl font-semibold mb-4">Login</h2>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-sm">Email</label>
          <input className="w-full border rounded p-2" value={email} onChange={e=>setEmail(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm">Password</label>
          <input type="password" className="w-full border rounded p-2" value={password} onChange={e=>setPassword(e.target.value)} />
        </div>
        <div className="flex items-center justify-between">
          <button className="px-4 py-2 bg-indigo-600 text-white rounded" disabled={loading}>{loading? 'Logging...' : 'Login'}</button>
          <Link to="/register" className="text-sm text-indigo-600">Create account</Link>
        </div>
      </form>
    </div>
  )
}
