import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Sparkles, Mail, Lock, User, Eye, EyeOff, Loader2 } from 'lucide-react'
import { register } from '../api/auth'
import { useStore } from '../store/useStore'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const navigate = useNavigate()
  const setAuth  = useStore((s) => s.setAuth)

  const [form, setForm] = useState({ fullName: '', username: '', email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.fullName || !form.username || !form.email || !form.password)
      return toast.error('Please fill in all fields')
    if (form.password.length < 6)
      return toast.error('Password must be at least 6 characters')

    setLoading(true)
    try {
      const { data } = await register(form)
      setAuth(data.user, data.token)
      toast.success(`Welcome to ARIA, ${data.user.fullName.split(' ')[0]}! 🎉`)
      navigate('/chat')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const fields = [
    { key: 'fullName',  label: 'Full Name',  placeholder: 'Jane Smith',          icon: User, type: 'text' },
    { key: 'username',  label: 'Username',   placeholder: 'janesmith',           icon: User, type: 'text' },
    { key: 'email',     label: 'Email',      placeholder: 'jane@example.com',    icon: Mail, type: 'email' },
  ]

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-surface-950">
      <div className="fixed inset-0 bg-mesh-dark pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-aria-500 to-aria-700 flex items-center justify-center glow-aria mb-4 animate-float">
            <Sparkles size={28} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-aria-400 to-violet-400 bg-clip-text text-transparent">
            Meet ARIA
          </h1>
          <p className="text-slate-400 mt-2 text-sm">Create your account to get started</p>
        </div>

        <div className="glass rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map(({ key, label, placeholder, icon: Icon, type }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">{label}</label>
                <div className="relative">
                  <Icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type={type}
                    placeholder={placeholder}
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="input-aria w-full pl-10"
                    autoComplete={key}
                  />
                </div>
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input-aria w-full pl-10 pr-11"
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Password strength */}
            {form.password && (
              <div className="space-y-1">
                <div className="flex gap-1">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${
                      form.password.length >= (i + 1) * 2
                        ? i < 2 ? 'bg-red-500' : i === 2 ? 'bg-yellow-500' : 'bg-green-500'
                        : 'bg-white/10'
                    }`} />
                  ))}
                </div>
                <p className="text-xs text-slate-500">
                  {form.password.length < 6 ? 'Too short' : form.password.length < 10 ? 'Fair' : 'Strong password'}
                </p>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 mt-2">
              {loading ? <><Loader2 size={18} className="animate-spin" /> Creating account...</> : 'Create Account'}
            </button>
          </form>

          <p className="text-xs text-slate-500 text-center mt-4">
            By creating an account you agree to use ARIA respectfully.
          </p>

          <div className="mt-4 text-center text-sm text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="text-aria-400 hover:text-aria-300 font-medium transition-colors">
              Sign in
            </Link>
          </div>
        </div>

        <div className="text-center mt-6">
          <Link to="/" className="text-slate-500 hover:text-slate-400 text-sm transition-colors">
            ← Back to home
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
