import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function AdminLogin() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const result = await login(form.username, form.password)
    setLoading(false)
    if (result.success) { toast.success('Welcome back!'); navigate('/admin/dashboard') }
    else setError(result.message || 'Invalid credentials')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="glass rounded-2xl p-8 bg-white/10 backdrop-blur-md border border-white/20">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold text-2xl">R</span>
            </div>
            <h1 className="text-2xl font-bold text-white">Admin Login</h1>
            <p className="text-blue-200 text-sm mt-1">Sign in to the Restorax admin panel</p>
          </div>
          {error && <div className="bg-red-500/20 border border-red-400/40 text-red-200 text-sm rounded-lg px-4 py-3 mb-4">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Username</label>
              <input type="text" required value={form.username} onChange={e => setForm(p=>({...p,username:e.target.value}))}
                className="w-full bg-white/10 border border-white/30 text-white placeholder-blue-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="admin" />
            </div>
            <div>
              <label className="block text-sm font-medium text-blue-100 mb-1">Password</label>
              <input type="password" required value={form.password} onChange={e => setForm(p=>({...p,password:e.target.value}))}
                className="w-full bg-white/10 border border-white/30 text-white placeholder-blue-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="••••••••" />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-blue-500 hover:bg-blue-400 text-white font-semibold py-3 rounded-lg transition-all duration-300 disabled:opacity-60 mt-2">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  )
}
