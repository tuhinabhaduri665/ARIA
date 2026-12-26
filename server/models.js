// Single source of truth for Groq model IDs.
// Check https://console.groq.com/docs/deprecations when requests start failing.
const gptOss = (model, reasoning_effort) => ({
  model,
  params: { reasoning_effort, include_reasoning: false },
});
// Preview-tier model on Groq: the most likely to be retired next.
const qwen = (reasoning_effort) => ({
  model: 'qwen/qwen3.8-27b',
  params: { reasoning_effort, reasoning_format: 'hidden' },
});

const MODELS = {
  'aria-lite':  gptOss('openai/gpt-oss-20b', 'low'),
  'aria-pro':   gptOss('openai/gpt-oss-120b', 'low'),
  'aria-ultra': qwen('medium'),
  'aria-omega': gptOss('openai/gpt-oss-120b', 'high'),
};

const getModel = (key) => MODELS[key] || MODELS['aria-pro'];
const VISION = qwen('none');

module.exports = { getModel, VISION };
