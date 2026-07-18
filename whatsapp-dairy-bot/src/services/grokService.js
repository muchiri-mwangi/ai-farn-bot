const axios = require('axios');
const { GROK_API_KEY, GROK_API_URL, GROK_MODEL } = require('../config/env');
const { DAIRY_SYSTEM_PROMPT } = require('../prompts/dairySystemPrompt');

/**
 * Calls the xAI Grok chat completions endpoint (OpenAI-compatible schema)
 * with the dairy-farming system prompt plus recent conversation history.
 *
 * @param {Array<{role: 'user'|'assistant', content: string}>} history
 * @param {string} userMessage
 * @returns {Promise<string>} assistant reply text
 */
async function getGrokReply(history, userMessage) {
  const messages = [
    { role: 'system', content: DAIRY_SYSTEM_PROMPT },
    ...history,
    { role: 'user', content: userMessage },
  ];

  try {
    const response = await axios.post(
      GROK_API_URL,
      {
        model: GROK_MODEL,
        messages,
        temperature: 0.6,
        max_tokens: 500,
      },
      {
        headers: {
          Authorization: `Bearer ${GROK_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 20000,
      }
    );

    const reply = response.data?.choices?.[0]?.message?.content;
    if (!reply) {
      throw new Error('Grok API returned no message content');
    }
    return reply.trim();
  } catch (err) {
    const details = err.response?.data || err.message;
    console.error('[grokService] Grok API error:', details);
    throw new Error('Failed to get a response from Grok');
  }
}

module.exports = { getGrokReply };
