import axios from 'axios'

const client = axios.create({ baseURL: '/api', withCredentials: true })

// Attach token from localStorage on each request
client.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token')
  if (token) cfg.headers = { ...(cfg.headers||{}), Authorization: `Bearer ${token}` }
  return cfg
})

// Helper to set token programmatically (store and return it)
export function setToken(token: string | null){
  if (token) localStorage.setItem('token', token)
  else localStorage.removeItem('token')
}

export function logout(){
  localStorage.removeItem('token')
  // optionally call backend logout if exists: client.post('/auth/logout')
}

export default client
