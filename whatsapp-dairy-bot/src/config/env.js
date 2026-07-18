require('dotenv').config();

function required(name, fallback = undefined) {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    console.warn(`[config] Warning: environment variable ${name} is not set.`);
  }
  return value;
}

module.exports = {
  PORT: process.env.PORT || 3000,

  // xAI Grok
  GROK_API_KEY: required('GROK_API_KEY'),
  GROK_API_URL: process.env.GROK_API_URL || 'https://api.x.ai/v1/chat/completions',
  GROK_MODEL: process.env.GROK_MODEL || 'grok-4-fast',

  // Twilio
  TWILIO_ACCOUNT_SID: required('TWILIO_ACCOUNT_SID'),
  TWILIO_AUTH_TOKEN: required('TWILIO_AUTH_TOKEN'),
  TWILIO_WHATSAPP_NUMBER: required('TWILIO_WHATSAPP_NUMBER'), // e.g. "whatsapp:+14155238886"

  // Whether to validate that incoming requests really came from Twilio.
  // Set to "false" only for local testing.
  VALIDATE_TWILIO_SIGNATURE: (process.env.VALIDATE_TWILIO_SIGNATURE || 'true') === 'true',

  // Public base URL of this deployment (Railway gives you one), used for
  // Twilio signature validation. e.g. https://your-app.up.railway.app
  PUBLIC_BASE_URL: process.env.PUBLIC_BASE_URL || '',

  // Max number of past turns kept per user in memory
  MAX_HISTORY_TURNS: parseInt(process.env.MAX_HISTORY_TURNS || '6', 10),
};
