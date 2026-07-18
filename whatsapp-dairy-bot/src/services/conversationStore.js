/**
 * Very simple in-memory conversation history store, keyed by WhatsApp number.
 *
 * NOTE: This resets whenever the process restarts (e.g. new Railway deploy),
 * and does not scale across multiple instances. For production use with
 * persistence, swap this out for a small database table (e.g. Postgres/
 * Railway Postgres plugin, or Redis) keyed by phone number.
 */
const { MAX_HISTORY_TURNS } = require('../config/env');

const store = new Map();

function getHistory(userId) {
  return store.get(userId) || [];
}

function appendTurn(userId, userMessage, assistantMessage) {
  const history = getHistory(userId);
  history.push({ role: 'user', content: userMessage });
  history.push({ role: 'assistant', content: assistantMessage });

  // Keep only the last N turns (each turn = 2 messages: user + assistant)
  const maxMessages = MAX_HISTORY_TURNS * 2;
  const trimmed = history.slice(-maxMessages);

  store.set(userId, trimmed);
}

function resetHistory(userId) {
  store.delete(userId);
}

module.exports = { getHistory, appendTurn, resetHistory };
