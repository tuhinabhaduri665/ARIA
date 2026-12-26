import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { resetPassword } from '../api/auth'
import { useStore } from '../store/useStore'
import toast from 'react-hot-toast'

export default function ResetPasswordPage() {
  const theme = useStore((s) => s.theme)
  const navigate = useNavigate()
  const token = useLocation().hash.slice(1)
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters')
    if (form.password !== form.confirm) return toast.error("Passwords don't match")
    setLoading(true)
    try {
      await resetPassword({ token, password: form.password })
      useStore.setState({ token: null })
      toast.success('Password updated. Please sign in.')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Reset failed')
    } finally {
      setLoading(false)
    }
  }

  const field = (key, label) => (
    <label className="block text-sm font-medium text-slate-300">
      {label}
      <input type="password" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className="input-aria w-full mt-1.5" autoComplete="new-password" />
    </label>
  )

  return (
    <div className={`min-h-screen flex items-center justify-center px-4 bg-surface-950 ${theme}`}>
      <div className="fixed inset-0 bg-mesh-dark pointer-events-none" />
      <div className="relative z-10 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-8 bg-gradient-to-r from-aria-400 to-violet-400 bg-clip-text text-transparent">
          Set a new password
        </h1>
        <div className="glass rounded-2xl p-8 shadow-2xl">
          {token ? (
          <form onSubmit={submit} className="space-y-5">
            {field('password', 'New password')}
            {field('confirm', 'Confirm new password')}
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 flex items-center justify-center gap-2">
              {loading ? <Loader2 size={18} className="animate-spin" /> : 'Update password'}
            </button>
          </form>
          ) : (
            <p className="text-sm text-slate-300 text-center">
              This link is incomplete. <Link to="/forgot-password" className="text-aria-400">Request a new one.</Link>
            </p>
          )}
        </div>
        <div className="text-center mt-6">
          <Link to="/login" className="text-slate-500 hover:text-slate-400 text-sm transition-colors">← Back to sign in</Link>
        </div>
      </div>
    </div>
  )
}
