const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Groq = require('groq-sdk');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowed = [
    'image/jpeg', 'image/png', 'image/gif', 'image/webp',
    'text/plain', 'text/markdown', 'application/json',
    'application/pdf', 'text/csv',
    'application/javascript', 'text/javascript',
    'text/html', 'text/css', 'application/xml', 'text/xml'
  ];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('File type not supported'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 20 * 1024 * 1024 } // 20MB
});

// Upload and analyze file
router.post('/', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const file = req.file;
    const isImage = file.mimetype.startsWith('image/');
    const fileUrl = `/uploads/${file.filename}`;
    let analysisContext = '';

    // For text-based files, read content
    if (!isImage) {
      try {
        const content = fs.readFileSync(file.path, 'utf8');
        analysisContext = content.slice(0, 8000); // First 8000 chars
      } catch (e) {
        analysisContext = '[Binary file — content not readable as text]';
      }
    }

    res.json({
      success: true,
      file: {
        originalName: file.originalname,
        filename: file.filename,
        mimetype: file.mimetype,
        size: file.size,
        url: fileUrl,
        isImage,
        content: analysisContext || null
      }
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message || 'Upload failed' });
  }
});

// Analyze uploaded file with ARIA
router.post('/analyze', authenticateToken, async (req, res) => {
  try {
    const { fileContent, fileName, fileType, userPrompt, model = 'aria-pro' } = req.body;

    const modelMap = {
      'aria-lite':  'llama-3.1-8b-instant',
      'aria-pro':   'llama-3.3-70b-versatile',
      'aria-ultra': 'qwen/qwen3-32b',
      'aria-omega': 'meta-llama/llama-4-scout-17b-16e-instruct'
    };

    const groqModel = modelMap[model] || 'llama3-70b-8192';

    const systemPrompt = `You are ARIA, an intelligent file analyzer. Analyze the provided file content and respond to the user's request about it. Be thorough, insightful, and helpful.`;

    const userMessage = userPrompt
      ? `File: "${fileName}" (${fileType})\n\nContent:\n${fileContent}\n\nUser's question: ${userPrompt}`
      : `Please analyze this file: "${fileName}" (${fileType})\n\nContent:\n${fileContent}\n\nProvide a comprehensive summary and any key insights.`;

    const completion = await groq.chat.completions.create({
      model: groqModel,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ],
      max_tokens: 2048,
      temperature: 0.5
    });

    res.json({
      analysis: completion.choices[0]?.message?.content || 'Could not analyze the file.'
    });

  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: 'Analysis failed' });
  }
});

module.exports = router;
