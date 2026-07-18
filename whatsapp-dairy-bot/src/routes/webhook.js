const express = require('express');
const twilio = require('twilio');
const {
  TWILIO_AUTH_TOKEN,
  VALIDATE_TWILIO_SIGNATURE,
  PUBLIC_BASE_URL,
} = require('../config/env');
const { getGrokReply } = require('../services/grokService');
const { getHistory, appendTurn, resetHistory } = require('../services/conversationStore');

const router = express.Router();
const { MessagingResponse } = twilio.twiml;

/**
 * Middleware to verify the request genuinely came from Twilio.
 * Skips validation if VALIDATE_TWILIO_SIGNATURE=false (useful for local dev
 * with tools like ngrok where header/URL mismatches are common).
 */
function verifyTwilioRequest(req, res, next) {
  if (!VALIDATE_TWILIO_SIGNATURE) return next();

  const twilioSignature = req.headers['x-twilio-signature'];
  const url = `${PUBLIC_BASE_URL}${req.originalUrl}`;

  const isValid = twilio.validateRequest(
    TWILIO_AUTH_TOKEN,
    twilioSignature,
    url,
    req.body
  );

  if (!isValid) {
    console.warn('[webhook] Invalid Twilio signature - rejecting request');
    return res.status(403).send('Invalid signature');
  }

  next();
}

router.post('/webhook', verifyTwilioRequest, async (req, res) => {
  const incomingMessage = (req.body.Body || '').trim();
  const from = req.body.From; // e.g. "whatsapp:+2547XXXXXXXX"

  const twiml = new MessagingResponse();

  if (!incomingMessage) {
    twiml.message(
      "Karibu! Niandikie swali lako kuhusu ng'ombe wa maziwa (breeds, chakula, afya, uzalishaji wa maziwa) nikusaidie."
    );
    res.type('text/xml').send(twiml.toString());
    return;
  }

  // Simple reset command
  if (incomingMessage.toLowerCase() === 'reset') {
    resetHistory(from);
    twiml.message('Mazungumzo yamewekwa upya. Tuanze upya - uliza swali lako!');
    res.type('text/xml').send(twiml.toString());
    return;
  }

  try {
    const history = getHistory(from);
    const reply = await getGrokReply(history, incomingMessage);
    appendTurn(from, incomingMessage, reply);

    twiml.message(reply);
  } catch (err) {
    console.error('[webhook] Error handling message:', err.message);
    twiml.message(
      'Samahani, kuna hitilafu kidogo kwa sasa. Jaribu tena baada ya muda kidogo.'
    );
  }

  res.type('text/xml').send(twiml.toString());
});

module.exports = router;
