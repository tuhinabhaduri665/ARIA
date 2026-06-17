import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Sparkles, Zap, Brain, Mic, Image, FileText, Shield, ChevronRight } from 'lucide-react'

const features = [
  { icon: Brain,    title: 'Emotionally Intelligent', desc: 'Adapts tone and energy to match exactly how you feel and communicate.' },
  { icon: Zap,      title: 'Multiple AI Versions',    desc: 'ARIA Lite, Pro, Ultra & Omega — choose the intelligence level you need.' },
  { icon: Mic,      title: 'Voice Assistant',          desc: 'Natural voice responses with multiple male & female voice choices.' },
  { icon: Image,    title: 'Image Creation',           desc: 'Generate stunning AI art from your imagination with a single prompt.' },
  { icon: FileText, title: 'Deep Research',            desc: 'Multi-angle, comprehensive research reports on any topic.' },
  { icon: Shield,   title: 'Secure & Private',         desc: 'Your conversations are yours. Full auth protection, no data sharing.' },
]

const models = [
  { name: 'ARIA Lite',  tag: 'Fast',          desc: 'Quick answers, everyday tasks',          color: 'from-slate-500 to-slate-600' },
  { name: 'ARIA Pro',   tag: 'Balanced',       desc: 'Smart conversations & analysis',         color: 'from-aria-500 to-aria-600' },
  { name: 'ARIA Ultra', tag: 'Powerful',       desc: 'Deep reasoning & extended context',      color: 'from-violet-500 to-purple-600' },
  { name: 'ARIA Omega', tag: 'Elite',          desc: 'Peak intelligence for complex tasks',    color: 'from-amber-500 to-orange-600' },
]

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-surface-950 text-slate-100 overflow-x-hidden">
      {/* Background mesh */}
      <div className="fixed inset-0 bg-mesh-dark pointer-events-none" />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-aria-500 to-aria-700 flex items-center justify-center glow-aria-sm">
            <Sparkles size={18} className="text-white" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-aria-400 to-violet-400 bg-clip-text text-transparent">ARIA</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/login')}
            className="btn-ghost text-sm px-5 py-2">Sign In</button>
          <button onClick={() => navigate('/register')}
            className="btn-primary text-sm px-5 py-2">Get Started</button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 flex flex-col items-center text-center px-6 pt-20 pb-32">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="inline-flex items-center gap-2 bg-aria-500/10 border border-aria-500/20 rounded-full px-4 py-1.5 text-aria-400 text-sm font-medium mb-8">
            <Sparkles size={14} />
            Introducing ARIA v1.0
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6">
            <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              Your AI Companion
            </span>
            <br />
            <span className="bg-gradient-to-r from-aria-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
              That Actually Gets You
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            ARIA adapts to your mood, matches your energy, and responds like your most brilliant, empathetic friend.
            Whether you need a deep conversation, quick code, or creative ideas — ARIA delivers.
          </p>
          <div className="flex items-center gap-4 justify-center flex-wrap">
            <button onClick={() => navigate('/register')}
              className="btn-primary text-base px-8 py-3.5 flex items-center gap-2 animate-glow">
              Start Chatting Free <ChevronRight size={18} />
            </button>
            <button onClick={() => navigate('/login')}
              className="glass text-slate-200 hover:text-white font-semibold rounded-xl px-8 py-3.5 text-base transition-all duration-200 hover:border-aria-500/30">
              Sign In
            </button>
          </div>
        </motion.div>

        {/* Hero visual */}
        <motion.div
          initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }}
          className="mt-20 w-full max-w-3xl glass rounded-3xl p-6 shadow-2xl glow-aria"
        >
          <div className="flex items-center gap-2 mb-5">
            <div className="w-3 h-3 rounded-full bg-red-500/70" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
            <div className="w-3 h-3 rounded-full bg-green-500/70" />
            <span className="ml-3 text-slate-500 text-xs font-mono">ARIA Chat</span>
          </div>
          <div className="space-y-4 text-left">
            <div className="flex justify-end">
              <div className="msg-user text-sm">I'm feeling kind of overwhelmed today 😔</div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-aria-500 to-aria-700 flex items-center justify-center flex-shrink-0 mt-1">
                <Sparkles size={14} className="text-white" />
              </div>
              <div className="msg-aria text-sm leading-relaxed">
                Hey, I hear you. That feeling of being overwhelmed can be really heavy — like everything's piling on at once. 💙<br /><br />
                Want to talk about what's going on? Sometimes just getting it out helps. And I'm not going anywhere — I'm all yours right now.
              </div>
            </div>
            <div className="flex justify-end">
              <div className="msg-user text-sm">Can you also help me write a Python web scraper?</div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-aria-500 to-aria-700 flex items-center justify-center flex-shrink-0 mt-1">
                <Sparkles size={14} className="text-white" />
              </div>
              <div className="msg-aria text-sm">
                Absolutely — switching gears is sometimes the best reset. Let's build something cool 🚀<br />
                <span className="text-aria-400 text-xs">Here's a clean scraper using requests + BeautifulSoup...</span>
              </div>
            </div>
          </div>
          {/* Typing indicator */}
          <div className="flex items-center gap-1.5 mt-4 pl-11">
            <span className="typing-dot" />
            <span className="typing-dot" />
            <span className="typing-dot" />
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="relative z-10 px-6 py-24 max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ duration: 0.6 }} viewport={{ once: true }}>
          <h2 className="text-4xl font-bold text-center mb-4">
            Everything you need, <span className="text-aria-400">nothing you don't</span>
          </h2>
          <p className="text-slate-400 text-center mb-16 text-lg">Built for real conversations. Powered by the best AI models.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div key={f.title}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.08 }} viewport={{ once: true }}
                className="glass rounded-2xl p-6 hover:border-aria-500/30 transition-all duration-300 group"
              >
                <div className="w-12 h-12 rounded-xl bg-aria-500/10 border border-aria-500/20 flex items-center justify-center mb-4 group-hover:bg-aria-500/20 transition-colors">
                  <f.icon size={22} className="text-aria-400" />
                </div>
                <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Models */}
      <section className="relative z-10 px-6 py-24 max-w-6xl mx-auto">
        <h2 className="text-4xl font-bold text-center mb-4">Choose your <span className="text-aria-400">intelligence level</span></h2>
        <p className="text-slate-400 text-center mb-16 text-lg">Four versions of ARIA, each purpose-built for different needs.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {models.map((m, i) => (
            <motion.div key={m.name}
              initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: i * 0.1 }} viewport={{ once: true }}
              className="glass rounded-2xl p-6 text-center hover:border-aria-500/30 transition-all duration-300 group hover:-translate-y-1"
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${m.color} mx-auto mb-4 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                <Sparkles size={24} className="text-white" />
              </div>
              <div className="text-xs font-semibold text-aria-400 bg-aria-500/10 rounded-full px-3 py-0.5 inline-block mb-3">{m.tag}</div>
              <h3 className="font-bold text-white text-lg mb-2">{m.name}</h3>
              <p className="text-slate-400 text-sm">{m.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 px-6 py-24 text-center">
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} viewport={{ once: true }}>
          <h2 className="text-4xl md:text-5xl font-extrabold mb-6">
            Ready to meet <span className="bg-gradient-to-r from-aria-400 to-violet-400 bg-clip-text text-transparent">ARIA</span>?
          </h2>
          <p className="text-slate-400 text-lg mb-10">Join thousands already having the most human AI conversations of their lives.</p>
          <button onClick={() => navigate('/register')}
            className="btn-primary text-lg px-12 py-4 animate-glow">
            Create Free Account
          </button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-8 text-center text-slate-600 text-sm">
        © 2024 ARIA · Adaptive Responsive Intelligent Assistant
      </footer>
    </div>
  )
}
