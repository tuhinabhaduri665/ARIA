const express = require('express');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Generate image via Pollinations AI (free, no API key needed)
router.post('/generate', authenticateToken, async (req, res) => {
  try {
    const { prompt, width = 1024, height = 1024, model = 'flux' } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const encodedPrompt = encodeURIComponent(prompt);
    const seed = Math.floor(Math.random() * 999999);

    // Pollinations AI - free image generation
    const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&model=${model}&seed=${seed}&nologo=true&enhance=true`;

    res.json({
      imageUrl,
      prompt,
      width,
      height,
      model,
      seed
    });

  } catch (error) {
    console.error('Image generation error:', error);
    res.status(500).json({ error: 'Failed to generate image' });
  }
});

module.exports = router;
