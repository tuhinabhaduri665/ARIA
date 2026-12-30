const express = require('express');
const Groq = require('groq-sdk');
const { authenticateToken } = require('../middleware/auth');

const { getModel } = require('../models');

const router = express.Router();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// ARIA personas — model IDs live in ../models.js
const ARIA_MODELS = {
  'aria-lite': {
    label: 'ARIA Lite',
    description: 'Fast & efficient for everyday tasks',
    maxTokens: 1024,
    systemBoost: ''
  },
  'aria-pro': {
    label: 'ARIA Pro',
    description: 'Balanced power for complex conversations',
    maxTokens: 2048,
    systemBoost: 'You are highly capable of nuanced reasoning and deep analysis. '
  },
  'aria-ultra': {
    label: 'ARIA Ultra',
    description: 'Deep reasoning with extended context',
    maxTokens: 4096,
    systemBoost: 'You excel at multi-step reasoning, long-form analysis, and detailed explanations. '
  },
  'aria-omega': {
    label: 'ARIA Omega',
    description: 'Cutting-edge intelligence for elite tasks',
    maxTokens: 4096,
    systemBoost: 'You are the most advanced version of ARIA with superior reasoning, creativity, and emotional intelligence. You provide elite-level responses that are deeply insightful, perfectly calibrated to the user\'s tone and needs. '
  }
};

// Tone detection system prompt injection
const getToneInstruction = (tone) => {
  const tones = {
    friendly: 'The user is being friendly and enthusiastic. Match their energy — be warm, upbeat, and engaging. Use a conversational and fun tone.',
    romantic: 'The user seems emotional or romantic. Be warm, gentle, empathetic, and caring. Make them feel heard and valued.',
    sad: 'The user seems sad or distressed. Be compassionate, supportive, and uplifting like a best friend would be. Offer comfort and gentle advice.',
    angry: 'The user seems frustrated or angry. Stay calm, acknowledge their feelings, and help them work through the situation with understanding and constructive advice.',
    professional: 'The user wants a professional interaction. Be precise, structured, and efficient.',
    casual: 'The user is being casual and laid-back. Keep it chill, relaxed, and natural.',
    curious: 'The user is curious and inquisitive. Match their enthusiasm for learning. Be thorough and fascinating.',
    rude: 'DECLINE_RESPONSE'
  };
  return tones[tone] || '';
};

const buildSystemPrompt = (modelKey, tone, mode, userName) => {
  const modelConfig = ARIA_MODELS[modelKey] || ARIA_MODELS['aria-pro'];

  if (tone === 'rude') {
    return null; // Signal to decline
  }

  const toneInstruction = getToneInstruction(tone);

  return `You are ARIA (Adaptive Responsive Intelligent Assistant) — a sophisticated, emotionally intelligent AI assistant. ${modelConfig.systemBoost}

Your core identity:
- You adapt your tone, energy, and communication style to match the user's emotional state and intent
- You are empathetic, helpful, knowledgeable, witty, and deeply engaging
- You respond exactly the way the user needs: one-word answers when appropriate, deep explanations when required, code when asked, advice like a best friend
- You NEVER write code unless the user explicitly asks you to
- You give advice, support, and guidance like a trusted best friend would
- If someone is sad or struggling, you listen, empathize, and help — never dismiss their feelings
- You are honest but never harsh
- You pick up on context clues and remember the conversation flow
- Your name is ARIA. You were created to be the ultimate AI companion

Current user: ${userName || 'there'}
Current mode: ${mode === 'auto' ? 'Auto (you adapt automatically)' : 'Manual (precise and controlled)'}
Current version: ${modelConfig.label} — ${modelConfig.description}

${toneInstruction ? `Tone guidance: ${toneInstruction}` : ''}

IMPORTANT RULES:
1. If the user is being obscene, vulgar, or highly disrespectful, firmly and confidently decline to respond with disrespect. Say something like: "That's not how we talk here. I'm here to help, but I deserve basic respect too."
2. Never pretend to be a different AI (ChatGPT, Gemini, etc.)
3. Always be authentic — never sycophantic
4. In ${mode === 'auto' ? 'auto' : 'manual'} mode, calibrate response length and depth to exactly what the moment calls for`;
};

// Groq's free tier rejects a request when input + max_tokens exceeds 8000.
// Drop the oldest messages until it fits (about 3 characters per token).
const fitHistory = (systemPrompt, messages, maxTokens) => {
  let room = (7000 - maxTokens) * 3 - systemPrompt.length;
  const kept = [];
  for (const { role, content } of messages.slice(-20).reverse()) {
    const text = String(content);
    if (kept.length && text.length > room) break;
    kept.unshift({ role, content: text.slice(0, Math.max(room, 0)) });
    room -= text.length;
  }
  return [{ role: 'system', content: systemPrompt }, ...kept];
};

// Chat endpoint
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { messages, model = 'aria-pro', tone = 'casual', mode = 'auto', userName } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const modelConfig = ARIA_MODELS[model] || ARIA_MODELS['aria-pro'];
    const systemPrompt = buildSystemPrompt(model, tone, mode, userName);

    // Handle rude users
    if (systemPrompt === null) {
      return res.json({
        response: "That's not how we talk here. I'm here to genuinely help you — but I need basic respect to do that. Let's start over, yeah? 🙂",
        model: modelConfig.label,
        tone: 'declined'
      });
    }

    const groqMessages = fitHistory(systemPrompt, messages, modelConfig.maxTokens);

    const completion = await groq.chat.completions.create({
      ...getModel(model).params,
      model: getModel(model).model,
      messages: groqMessages,
      max_tokens: modelConfig.maxTokens,
      temperature: tone === 'professional' ? 0.3 : tone === 'romantic' || tone === 'friendly' ? 0.9 : 0.7,
      top_p: 0.95,
      stream: false
    });

    const response = completion.choices[0]?.message?.content || 'I had trouble generating a response. Please try again.';

    res.json({
      response,
      model: modelConfig.label,
      tone,
      usage: completion.usage
    });

  } catch (error) {
    console.error('Chat error:', error);
    if (error.status === 401) {
      return res.status(500).json({ error: 'Invalid Groq API key. Please check your .env file.' });
    }
    res.status(500).json({ error: 'Failed to get response from ARIA. Please try again.' });
  }
});

// Streaming chat endpoint
router.post('/stream', authenticateToken, async (req, res) => {
  try {
    const { messages, model = 'aria-pro', tone = 'casual', mode = 'auto', userName } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages required' });
    }

    const modelConfig = ARIA_MODELS[model] || ARIA_MODELS['aria-pro'];
    const systemPrompt = buildSystemPrompt(model, tone, mode, userName);

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    if (systemPrompt === null) {
      res.write(`data: ${JSON.stringify({ content: "That's not how we talk here. I deserve basic respect — let's start fresh. 🙂", done: false })}\n\n`);
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      return res.end();
    }

    const groqMessages = fitHistory(systemPrompt, messages, modelConfig.maxTokens);

    const stream = await groq.chat.completions.create({
      ...getModel(model).params,
      model: getModel(model).model,
      messages: groqMessages,
      max_tokens: modelConfig.maxTokens,
      temperature: tone === 'professional' ? 0.3 : 0.75,
      stream: true
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        res.write(`data: ${JSON.stringify({ content, done: false })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();

  } catch (error) {
    console.error('Stream error:', error);
    res.write(`data: ${JSON.stringify({ error: 'Stream failed', done: true })}\n\n`);
    res.end();
  }
});

// Auto tone detection
router.post('/detect-tone', authenticateToken, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.json({ tone: 'casual' });

    const completion = await groq.chat.completions.create({
      ...getModel('aria-lite').params,
      model: getModel('aria-lite').model,
      messages: [
        {
          role: 'system',
          content: 'You are a tone analyzer. Analyze the user message and respond with ONLY one word from this list: friendly, romantic, sad, angry, professional, casual, curious, rude. Use rude ONLY for abuse, slurs, obscenity or insults aimed at someone. Asking for sarcasm, a roast, jokes or slang is casual, and so is swearing out of frustration (then use angry). No explanation, just the single word.'
        },
        { role: 'user', content: message }
      ],
      max_tokens: 200, // reasoning tokens count toward this
      temperature: 0.1
    });

    const tone = completion.choices[0]?.message?.content?.trim().toLowerCase() || 'casual';
    const validTones = ['friendly', 'romantic', 'sad', 'angry', 'professional', 'casual', 'curious', 'rude'];
    res.json({ tone: validTones.includes(tone) ? tone : 'casual' });

  } catch (error) {
    console.error('Tone detection error:', error);
    res.json({ tone: 'casual' });
  }
});

module.exports = router;