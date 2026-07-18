# Ng'ombe Bot — WhatsApp AI Dairy Farming Assistant

A WhatsApp bot that answers dairy cow farming questions (breeds, feeding, health,
breeding, milk quality, farm economics) for smallholder farmers in Kenya. Built with:

- **Node.js + Express** — webhook server
- **Twilio WhatsApp API** — sending/receiving WhatsApp messages
- **xAI Grok API** — the AI brain behind the replies
- **Railway.app** — hosting

## How it works

1. A farmer sends a WhatsApp message to your Twilio WhatsApp number.
2. Twilio forwards it as a webhook POST to `/webhook` on this server.
3. The server sends the message (plus recent conversation history) to Grok,
   using a system prompt specialized for Kenyan dairy farming.
4. The reply is sent back to the farmer via Twilio's TwiML response.

Conversation history is currently kept in memory per phone number (resets on
redeploy/restart) — see `src/services/conversationStore.js` for notes on
upgrading to a real database.

## Project structure

```
whatsapp-dairy-bot/
├── index.js                       # Express app entry point
├── src/
│   ├── config/env.js               # Loads and validates env vars
│   ├── prompts/dairySystemPrompt.js# The AI's dairy-farming persona/instructions
│   ├── routes/webhook.js           # Twilio webhook endpoint + signature check
│   └── services/
│       ├── grokService.js          # Calls the xAI Grok chat completions API
│       └── conversationStore.js    # In-memory per-user chat history
├── .env.example
├── .gitignore
├── package.json
└── railway.json
```

## 1. Prerequisites

- A [Twilio](https://www.twilio.com/) account with WhatsApp enabled
  (start with the free **Twilio WhatsApp Sandbox** for testing).
- An [xAI](https://x.ai/) account with API access and a Grok API key.
- A [Railway](https://railway.app/) account.
- [Git](https://git-scm.com/) and a GitHub account.

## 2. Local setup

```bash
git clone <your-repo-url>
cd whatsapp-dairy-bot
npm install
cp .env.example .env
```

Fill in `.env` with your real credentials:

- `GROK_API_KEY` — from your xAI dashboard.
- `GROK_MODEL` — check the [xAI docs](https://docs.x.ai/) for currently
  available model names and update if needed (default here is a placeholder).
- `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` — from the Twilio Console.
- `TWILIO_WHATSAPP_NUMBER` — your Twilio WhatsApp sender, e.g.
  `whatsapp:+14155238886` (the sandbox number, or your approved sender).
- `PUBLIC_BASE_URL` — leave as your Railway URL once deployed; for local
  testing with `ngrok`, set this to the ngrok HTTPS URL, or set
  `VALIDATE_TWILIO_SIGNATURE=false` to skip signature checks locally.

Run locally:

```bash
npm run dev
```

For local testing, expose your server with a tunnel (e.g. `ngrok http 3000`)
and point the Twilio Sandbox "WHEN A MESSAGE COMES IN" webhook to
`https://<your-ngrok-id>.ngrok-free.app/webhook`.

## 3. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: WhatsApp dairy farming bot"
git branch -M main
git remote add origin <your-empty-github-repo-url>
git push -u origin main
```

## 4. Deploy on Railway

1. In Railway, click **New Project → Deploy from GitHub repo** and select this repo.
2. Railway will detect Node.js automatically (via Nixpacks) and use `npm start`
   as defined in `railway.json`.
3. Go to your service's **Variables** tab and add all the variables from
   `.env.example` with your real values.
4. Once deployed, copy your Railway public URL (e.g.
   `https://whatsapp-dairy-bot-production.up.railway.app`) and set it as
   `PUBLIC_BASE_URL` in the Railway variables too, then redeploy.
5. In the Twilio Console, set your WhatsApp Sandbox (or approved WhatsApp
   Sender) webhook for incoming messages to:
   `https://<your-railway-url>/webhook`

## 5. Test it

Send a WhatsApp message to your Twilio number, e.g.:

> "Ng'ombe wangu wa Friesian anatoa maziwa kidogo, nifanye nini?"

or

> "What's the best feeding routine for a lactating Ayrshire cow?"

Send `reset` at any time to clear that user's conversation history.

## Customizing

- **Persona / knowledge focus**: edit `src/prompts/dairySystemPrompt.js`.
- **Model / temperature / token limits**: edit `src/services/grokService.js`.
- **History length**: `MAX_HISTORY_TURNS` in `.env`.
- **Persistence**: swap `conversationStore.js` for a database (Railway offers
  a one-click Postgres or Redis plugin) if you want history to survive restarts
  and scale across multiple instances.

## Notes on safety

The bot is instructed to avoid prescribing specific drug dosages and to defer
health emergencies to a local vet or animal health officer — see the system
prompt for the exact guardrails. Review and adjust these before going live
with real farmers.

## License

MIT — do whatever you like with this.
