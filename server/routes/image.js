const express = require('express');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// <img> tags can't send auth headers, so image links are signed instead.
// The Pollinations key stays on the server.
const sign = (q) => crypto.createHmac('sha256', process.env.JWT_SECRET)
  .update(JSON.stringify([q.p, q.w, q.h, q.seed])).digest('hex');
const size = (n) => String(Math.min(1280, Math.max(256, parseInt(n, 10) || 1024)));

router.post('/generate', authenticateToken, rateLimit({ windowMs: 60 * 1000, max: 5, message: { error: 'Slow down: 5 images a minute.' } }), (req, res) => {
  const { prompt, width, height } = req.body;
  if (typeof prompt !== 'string' || !prompt.trim()) return res.status(400).json({ error: 'Prompt is required' });
  if (!process.env.POLLINATIONS_API_KEY) return res.status(503).json({ error: 'Image generation is not configured (POLLINATIONS_API_KEY missing)' });

  const q = { p: prompt.trim().slice(0, 500), w: size(width), h: size(height), seed: String(crypto.randomInt(999999)) };
  res.json({ imageUrl: `/api/image/view?${new URLSearchParams({ ...q, sig: sign(q) })}`, prompt: q.p });
});

router.get('/view', async (req, res) => {
  const { p, w, h, seed, sig } = req.query;
  const expected = sign({ p, w, h, seed });
  if (typeof sig !== 'string' || sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return res.status(403).json({ error: 'Invalid image link' });
  }
  try {
    const model = process.env.POLLINATIONS_MODEL || 'zimage';
    const url = `https://gen.pollinations.ai/image/${encodeURIComponent(p)}?${new URLSearchParams({ model, width: w, height: h, seed, safe: 'true' })}`;
    const r = await fetch(url, {
      headers: { Authorization: `Bearer ${process.env.POLLINATIONS_API_KEY}` },
      signal: AbortSignal.timeout(90000)
    });
    if (!r.ok) {
      console.error('Pollinations error:', r.status, (await r.text()).slice(0, 300));
      return res.status(502).json({ error: 'Image generation failed' });
    }
    res.set('Content-Type', r.headers.get('content-type') || 'image/jpeg');
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(Buffer.from(await r.arrayBuffer()));
  } catch (e) {
    console.error('Image error:', e.message);
    res.status(502).json({ error: 'Image generation failed' });
  }
});

module.exports = router;
