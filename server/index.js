const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const rateLimit = require('express-rate-limit');

dotenv.config({ path: path.join(__dirname, '../.env') });

const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');
const imageRoutes = require('./routes/image');
const uploadRoutes = require('./routes/upload');
const researchRoutes = require('./routes/research');
const voiceRoutes = require('./routes/voice');

const app = express();
const PORT = process.env.PORT || 3001;

// Behind Render's proxy: without this all users share one rate-limit bucket
app.set('trust proxy', 1);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: { error: 'Too many requests, please try again later.' }
});

const chatLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 30,
  message: { error: 'Chat rate limit exceeded. Please slow down.' }
});

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'https://aria-plum.vercel.app',
  process.env.FRONTEND_URL?.replace(/\/+$/, ''),
].filter(Boolean)

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, Render health checks)
    if (!origin) return callback(null, true)
    if (allowedOrigins.includes(origin)) {
      callback(null, true)
    } else {
      callback(null, false)
    }
  },
  credentials: true
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use('/api/', limiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatLimiter, chatRoutes);
app.use('/api/image', imageRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/research', researchRoutes);
app.use('/api/voice', chatLimiter, voiceRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ARIA is online', version: '1.0.0', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`\n🤖 ARIA Server running on port ${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}/api`);
  console.log(`✅ Environment: ${process.env.NODE_ENV}\n`);
});
