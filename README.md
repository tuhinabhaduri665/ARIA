# ARIA — Adaptive Responsive Intelligent Assistant

A friendly and intelligent AI assistant designed to help with questions, productivity, creativity, and everyday conversations through a natural and interactive experience.
---

## Features

- **Tone-Adaptive AI** — Detects your mood and responds accordingly (friendly, supportive, professional, emotional, etc.)
- **4 AI Model Versions** — ARIA Lite, Pro, Ultra, Omega — each progressively more capable
- **Streaming Responses** — Real-time token-by-token output
- **Voice Assistant** — Text-to-speech with male/female voice selection
- **Voice Input** — Speak your messages via microphone
- **Image Generation** — AI art via Pollinations (free, no extra API key)
- **Deep Research Mode** — Multi-angle comprehensive research reports
- **File Uploads** — Attach images, code, text files, PDFs for analysis
- **Auto/Manual Mode** — Let ARIA adapt automatically or control tone manually
- **Dark/Light Theme** — Sleek UI with full theme support
- **Auth System** — JWT-secured register/login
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
│   ├── middleware/auth.js    # JWT middleware
│   ├── routes/
│   │   ├── auth.js           # Register, login, profile
│   │   ├── chat.js           # Chat + streaming + tone detection
│   │   ├── image.js          # Image generation (Pollinations)
│   │   ├── upload.js         # File upload + analysis
│   │   └── research.js       # Deep research pipeline
│   └── data/users.json       # Local user store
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
| ARIA Lite | LLaMA 3 8B | Quick answers, casual chat |
| ARIA Pro | LLaMA 3 70B | Balanced — most everyday use |
| ARIA Ultra | Mixtral 8x7B | Deep reasoning, long context |
| ARIA Omega | Gemma 2 9B | Elite, creative, complex tasks |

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



