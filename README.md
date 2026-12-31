# ARIA — Adaptive Responsive Intelligent Assistant

A friendly and intelligent AI assistant designed to help with questions, productivity, creativity, and everyday conversations through a natural and interactive experience.
---

## Features

- **Tone-Adaptive AI** — Detects your mood and responds accordingly (friendly, supportive, professional, emotional, etc.)
- **4 AI Model Versions** — ARIA Lite, Pro, Ultra, Omega — each progressively more capable
- **Streaming Responses** — Real-time token-by-token output
- **Voice Assistant** — Text-to-speech with male/female voice selection
- **Voice Input** — Speak your messages via microphone
- **Image Generation** — AI art via Pollinations (needs an API key)
- **Deep Research Mode** — Multi-angle comprehensive research reports
- **File Uploads** — Attach images, PDFs, code and text files
- **Auto/Manual Mode** — Auto adapts to your tone; Manual keeps a fixed professional tone
- **Dark/Light Theme** — Sleek UI with full theme support
- **Auth System** — JWT-secured register/login with emailed password reset
- **Conversation History** — Persistent chat sessions with rename/delete

---

## Quick Start

### 1. Prerequisites
- Node.js v18+ installed
- A free Groq API key from [console.groq.com](https://console.groq.com)

### 2. Setup
```bash
# Run the setup script (Windows)
setup.bat

# Or manually:
npm install
cd client && npm install
```

### 3. Configure API Key
Edit `.env` in the root folder:
```
GROQ_API_KEY=your_actual_groq_api_key_here
JWT_SECRET=a_long_random_string
POLLINATIONS_API_KEY=sk_...          # images
DATABASE_URL=postgres://...          # required in production
BREVO_API_KEY=...                    # password reset email
EMAIL_FROM=your_verified_sender@example.com
FRONTEND_URL=http://localhost:5173   # your live frontend URL in production
TAVILY_API_KEY=tvly-...
```

### 4. Start ARIA
```bash
# Windows — double-click start-aria.bat
# Or run manually in two terminals:

# Terminal 1 (backend):
node server/index.js

# Terminal 2 (frontend):
cd client && npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Project Structure

```
Chatbot_2/
├── server/
│   ├── index.js              # Express server entry
│   ├── models.js             # Groq model IDs
│   ├── middleware/auth.js    # JWT middleware
│   ├── routes/
│   │   ├── auth.js           # Register, login, profile
│   │   ├── chat.js           # Chat + streaming + tone detection
│   │   ├── image.js          # Image generation (Pollinations)
│   │   ├── upload.js         # File upload + analysis
│   │   └── research.js       # Deep research pipeline
│   └── data/users.json       # Local user store (created on first run, not committed)
├── client/
│   ├── src/
│   │   ├── api/              # Axios API layer
│   │   ├── components/
│   │   │   ├── chat/         # Sidebar, Header, MessageList, ChatInput
│   │   │   └── modals/       # Settings, Image, Research modals
│   │   ├── pages/            # Landing, Login, Register, Chat
│   │   ├── store/useStore.js # Zustand global state
│   │   └── index.css         # Tailwind + custom styles
│   └── vite.config.js
├── .env                      # API keys (not committed)
├── setup.bat                 # One-click setup
└── start-aria.bat            # One-click start
```

---

## ARIA Model Versions

| Version | Model | Best For |
|---------|-------|----------|
| ARIA Lite | GPT-OSS 20B | Quick answers, casual chat |
| ARIA Pro | GPT-OSS 120B (low reasoning) | Balanced — most everyday use |
| ARIA Ultra | Qwen 3.8 27B (preview) | Deep reasoning |
| ARIA Omega | GPT-OSS 120B (high reasoning) | Complex tasks |

---

## Tone Detection

In **Auto Mode**, ARIA detects your tone and adapts:
- 😄 Friendly → Matches your energy
- 💙 Emotional/Romantic → Warm and caring
- 😔 Sad → Supportive like a best friend
- 😠 Angry → Calm, understanding, constructive
- 💼 Professional → Precise and structured
- ✌️ Casual → Chill and natural
- 🔍 Curious → Enthusiastic and thorough
- 🚫 Rude/Obscene → Firmly declines disrespect

---

## Revival log (December 2026)

| # | Challenge | Fix |
|---|-----------|-----|
| 1 | All four Groq model IDs had been retired | Moved to current models, IDs kept in `server/models.js` |
| 2 | Stream errors showed as blank replies; split chunks lost text | Errors now trigger the fallback; chunks are buffered |
| 3 | User data file was committed to a public repo | Ignored by git and created at runtime |
| 4 | CORS accepted every website | Only listed origins and `FRONTEND_URL` |
| 5 | Uploaded HTML could run scripts on the backend | Served sandboxed; files filtered by extension |
| 6 | Each message reached the model twice | History no longer repeats it |
| 7 | Manual mode reused the last detected tone, even "rude" | Fixed professional tone |
| 8 | Expired logins got stuck; wrong password reloaded the page | 401 handled properly; saved chats survive expiry |
| 9 | Users behind the proxy shared one rate limit | Proxy trusted, so limits are per user IP |
| 10 | Suggestion chips did nothing | Wired up |
| 11 | Image previews broke in production; PDFs read as garbage | Previews use the API URL; PDFs rejected with a message |
| 12 | Accounts vanished when the server slept or redeployed | Postgres via `DATABASE_URL` |
| 13 | No way to recover a password | Emailed single-use reset link, 15 minute expiry |
| 14 | Image generation needed an API key | Server-side proxy holds the key |
| 15 | Voice input and output were unreliable | Whisper transcription; speech split into short chunks |
| 16 | Attachments failed | Read in memory; PDF text and image descriptions reach the model |

### Known limitations
- Scanned PDFs have no readable text, and only the first 8000 characters of a file are read.
- Uploads are limited to 10 MB, and images to 3 MB.
- Only the last 20 messages are sent to the model. Older or very long messages may be trimmed without notice.
- Tone detection can misread a message, including wrongly declining it as rude.
- Manual mode has no tone picker.
- Deep Research reads short excerpts from up to 8 web sources, not full pages. Its cross-check is automated and can miss errors.
- Safety checks on image generation and Deep Research can block harmless requests or miss harmful ones.
- There is no age verification or email verification at sign-up.
- ARIA is not a substitute for professional or crisis support.
- Anyone with a generated image's link can view it.
- Free tiers (Groq, Tavily, Render) have usage limits, and the server may take about a minute to wake after being idle.
