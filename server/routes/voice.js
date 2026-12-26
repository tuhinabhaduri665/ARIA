const express = require('express');
const multer = require('multer');
const Groq = require('groq-sdk');
const { toFile } = require('groq-sdk');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.post('/transcribe', authenticateToken, upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No audio received' });
    const ext = req.file.mimetype.includes('mp4') ? 'mp4' : req.file.mimetype.includes('ogg') ? 'ogg' : 'webm';
    const result = await groq.audio.transcriptions.create({
      file: await toFile(req.file.buffer, `speech.${ext}`),
      model: 'whisper-large-v3-turbo'
    });
    res.json({ text: result.text || '' });
  } catch (e) {
    console.error('Transcription error:', e);
    res.status(500).json({ error: 'Could not transcribe audio' });
  }
});

module.exports = router;
