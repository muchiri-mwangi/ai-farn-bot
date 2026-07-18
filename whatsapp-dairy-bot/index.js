const express = require('express');
const { PORT } = require('./src/config/env');
const webhookRouter = require('./src/routes/webhook');

const app = express();

// Twilio sends application/x-www-form-urlencoded webhook payloads
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Health check for Railway
app.get('/', (req, res) => {
  res.status(200).send("Ng'ombe Bot (WhatsApp Dairy Assistant) is running.");
});

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Twilio WhatsApp webhook
app.use('/', webhookRouter);

app.listen(PORT, () => {
  console.log(`Ng'ombe Bot server listening on port ${PORT}`);
});
