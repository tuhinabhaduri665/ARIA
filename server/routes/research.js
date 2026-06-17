const express = require('express');
const Groq = require('groq-sdk');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Deep Research endpoint — multi-step reasoning pipeline
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { query, model = 'aria-ultra', depth = 'standard' } = req.body;

    if (!query) {
      return res.status(400).json({ error: 'Research query is required' });
    }

    const modelMap = {
      'aria-lite':  'llama-3.1-8b-instant',
      'aria-pro':   'llama-3.3-70b-versatile',
      'aria-ultra': 'qwen/qwen3-32b',
      'aria-omega': 'meta-llama/llama-4-scout-17b-16e-instruct'
    };
    const groqModel = modelMap[model] || 'mixtral-8x7b-32768';

    const maxTokens = depth === 'deep' ? 6000 : depth === 'standard' ? 3000 : 1500;

    const researchSystemPrompt = `You are ARIA in Deep Research Mode — an elite research assistant capable of comprehensive, multi-angle analysis.

When given a research query, you:
1. Break down the topic into key sub-questions
2. Analyze each from multiple perspectives (scientific, historical, practical, etc.)
3. Synthesize findings into a coherent, well-structured report
4. Highlight key insights, controversies, and open questions
5. Provide actionable takeaways

Format your response with clear sections using markdown:
- Executive Summary
- Background & Context  
- Deep Analysis (with subsections)
- Key Findings
- Different Perspectives
- Practical Implications
- Conclusion & Takeaways

Be thorough, accurate, and intellectually engaging. Cite reasoning clearly.`;

    const completion = await groq.chat.completions.create({
      model: groqModel,
      messages: [
        { role: 'system', content: researchSystemPrompt },
        { role: 'user', content: `Deep research query: ${query}\n\nResearch depth: ${depth}` }
      ],
      max_tokens: maxTokens,
      temperature: 0.4,
      top_p: 0.9
    });

    const research = completion.choices[0]?.message?.content || 'Research could not be completed.';

    res.json({
      research,
      query,
      model: modelMap[model],
      depth,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Research error:', error);
    res.status(500).json({ error: 'Deep research failed. Please try again.' });
  }
});

module.exports = router;
