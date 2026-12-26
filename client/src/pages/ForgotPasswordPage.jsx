import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { forgotPassword } from '../api/auth'
import { useStore } from '../store/useStore'
import toast from 'react-hot-toast'

export default function ForgotPasswordPage() {
  const theme = useStore((s) => s.theme)
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!email.trim()) return toast.error('Enter your email')
    setLoading(true)
    try {
      await forgotPassword(email.trim())
      setSent(true)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not send the link')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`min-h-screen flex items-center justify-center px-4 bg-surface-950 ${theme}`}>
      <div className="fixed inset-0 bg-mesh-dark pointer-events-none" />
      <div className="relative z-10 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-8 bg-gradient-to-r from-aria-400 to-violet-400 bg-clip-text text-transparent">
          Forgot password?
        </h1>
        <div className="glass rounded-2xl p-8 shadow-2xl">
          {sent ? (
            <p className="text-sm text-slate-300 text-center">
              If that account exists, a reset link is on its way. It expires in 15 minutes. Check spam too.
            </p>
          ) : (
          <form onSubmit={submit} className="space-y-5">
            <label className="block text-sm font-medium text-slate-300">
              Email or Username
              <input type="text" value={email} onChange={(e) => setEmail(e.target.value)} className="input-aria w-full mt-1.5" autoComplete="email" />
            </label>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 flex items-center justify-center gap-2">
              {loading ? <Loader2 size={18} className="animate-spin" /> : 'Send reset link'}
            </button>
          </form>
          )}
        </div>
        <div className="text-center mt-6">
          <Link to="/login" className="text-slate-500 hover:text-slate-400 text-sm transition-colors">← Back to sign in</Link>
        </div>
      </div>
    </div>
  )
}
