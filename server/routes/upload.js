const express = require('express');
const multer = require('multer');
const path = require('path');
const Groq = require('groq-sdk');
const pdf = require('pdf-parse/lib/pdf-parse.js');
const { authenticateToken } = require('../middleware/auth');
const { getModel, VISION } = require('../models');

const router = express.Router();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Browsers report unreliable MIME types for code files, so check the extension
const IMAGES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.webp': 'image/webp' };
const TEXT = ['.txt', '.md', '.json', '.csv', '.js', '.jsx', '.ts', '.tsx', '.py', '.html', '.css', '.xml'];
const extOf = (name) => path.extname(name).toLowerCase();

// Files stay in memory: nothing is written to disk or served back
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = extOf(file.originalname);
    if (IMAGES[ext] || ext === '.pdf' || TEXT.includes(ext)) cb(null, true);
    else cb(new Error('File type not supported'), false);
  }
});

const describeImage = async (buffer, mime) => {
  if (buffer.length > 3 * 1024 * 1024) throw new Error('Image is too large (max 3MB)');
  const r = await groq.chat.completions.create({
    ...VISION.params,
    model: VISION.model,
    max_tokens: 1024,
    messages: [{ role: 'user', content: [
      { type: 'text', text: 'Describe this image in detail and transcribe any text in it.' },
      { type: 'image_url', image_url: { url: `data:${mime};base64,${buffer.toString('base64')}` } }
    ] }]
  });
  return r.choices[0]?.message?.content || '';
};

router.post('/', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const { buffer, originalname, size } = req.file;
    const ext = extOf(originalname);
    const isImage = Boolean(IMAGES[ext]);

    const content = isImage ? await describeImage(buffer, IMAGES[ext])
      : ext === '.pdf' ? (await pdf(buffer)).text
      : buffer.toString('utf8');

    if (!content.trim()) {
      return res.status(422).json({ error: 'No readable text found (scanned PDFs are not supported)' });
    }
    res.json({ success: true, file: { originalName: originalname, size, isImage, content: content.slice(0, 8000) } });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Could not read that file' });
  }
});

// Analyze uploaded file with ARIA
router.post('/analyze', authenticateToken, async (req, res) => {
  try {
    const { fileContent, fileName, fileType, userPrompt, model = 'aria-pro' } = req.body;


    const systemPrompt = `You are ARIA, an intelligent file analyzer. Analyze the provided file content and respond to the user's request about it. Be thorough, insightful, and helpful.`;

    const userMessage = userPrompt
      ? `File: "${fileName}" (${fileType})\n\nContent:\n${fileContent}\n\nUser's question: ${userPrompt}`
      : `Please analyze this file: "${fileName}" (${fileType})\n\nContent:\n${fileContent}\n\nProvide a comprehensive summary and any key insights.`;

    const completion = await groq.chat.completions.create({
      ...getModel(model).params,
      model: getModel(model).model,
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

// Return upload errors as JSON so the client can show them
router.use((err, req, res, next) => res.status(400).json({ error: err.message || 'Upload failed' }));

module.exports = router;
