# Quick Start

1. Create the environment files
```
node setup-env.js
```

2. Verify your API keys are working
```
node verify-keys.js
```

3. Install all dependencies
```
npm run install:all
```

4. Start the development servers
```
npm run dev
```

Or start them individually:

Terminal 1 - Backend
```
cd backend
npm run dev
```

Terminal 2 - Frontend
```
cd frontend
npm run dev
```

## 🧪 Quick Tests (PowerShell)
```powershell
# Backend health
Invoke-WebRequest http://localhost:8080/health | Select-Object -ExpandProperty Content

# Chat API (demo)
Invoke-RestMethod -Method Post -Uri http://localhost:8080/api/chat -Body (@{ text = 'hello'; emotionContext = @{ type='neutral'; confidence=1; intensity=0.5; triggers=@() } } | ConvertTo-Json) -ContentType 'application/json'
```

## 🔧 Troubleshooting

**Port already in use?**
```powershell
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**Dev fails: tsx not found (backend)?**
```powershell
npm i -D --prefix "backend" tsx typescript @types/node
```


 **Kill Port 3000**
```bash
# Open NEW terminal and run:
npx kill-port 3000

# Wait 3 seconds, then:
npm run dev
```

**Vite error: @vitejs/plugin-react missing (frontend)?**
```powershell
npm i -D --prefix "frontend" @vitejs/plugin-react@^4.0.0
```

**Install errors (Windows cache issues)?**
```powershell
rm -r -fo frontend/node_modules,backend/node_modules,package-lock.json
npm run install:all
```

---

# Advanced Guide (details)

## Prerequisites
- Node.js 18+ (recommend LTS) and npm
- Windows PowerShell (commands below use it)

## Project Structure
```
swar-ai/
  frontend/            # React + Vite + Tailwind + Framer Motion + R3F
  backend/             # Express + Socket.IO + TypeScript
  shared/              # Shared types
```

## Quick Start (Demo Mode)
Demo mode runs without API keys. It streams mock AI output and returns demo audio URLs.

```powershell
# From repo root (one time)
node setup-swar.js

# Go to project root
cd swar-ai

# Install dependencies for root + frontend + backend
npm run install:all

# (Optional) ensure backend env in demo mode
Copy-Item backend/.env.example backend/.env -Force
# Edit backend/.env if needed; DEMO_MODE=true is recommended initially

# Start both servers (frontend + backend)
npm run dev
```

- Frontend: http://localhost:3000 (Vite will move to 3001 if 3000 is busy)
- Backend health: http://localhost:5000/health

## Environment Variables (Backend)
Create `backend/.env` (or copy from `.env.example`) and fill when integrating real services.

```
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000

# AI Services
OPENAI_API_KEY=your_openai_key_here
HUGGINGFACE_TOKEN=your_hf_token_here
ELEVENLABS_API_KEY=your_elevenlabs_key_here
ELEVENLABS_VOICE_ID=default_voice_id

# Database
MONGODB_URI=your_mongodb_uri
FIREBASE_PROJECT_ID=your_firebase_project
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email

# Demo Mode
DEMO_MODE=true

# JWT
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

## Scripts
Root (`swar-ai`):
- `npm run install:all` — Install deps for root, frontend, backend
- `npm run dev` — Run both servers concurrently
- `npm run dev:frontend` — Frontend only
- `npm run dev:backend` — Backend only
- `npm run build` — Build frontend and backend

Frontend (`swar-ai/frontend`):
- `npm run dev` — Start Vite dev server
- `npm run build` — Typecheck + build to `dist`
- `npm run preview` — Preview built app

Backend (`swar-ai/backend`):
- `npm run dev` — Start server with `tsx watch`
- `npm run build` — `tsc` compile to `dist`
- `npm start` — Run compiled server

## Common Troubleshooting
- Port 3000 in use → Vite auto-switches to 3001; open the shown URL.
- Missing plugin `@vitejs/plugin-react` → run:
  ```powershell
  npm i -D --prefix "frontend" @vitejs/plugin-react@^4.0.0
  ```
- Backend dev fails (`tsx` not found) → run:
  ```powershell
  npm i -D --prefix "backend" tsx typescript @types/node
  ```
- Multer version error → already pinned to `^1.4.5-lts.1` in backend.
- Rate limiter version error → pinned to `^2.4.1` in backend.
- White page:
  - Hard refresh (Ctrl+Shift+R)
  - Check browser console for red errors and fix imports if any
  - Clear Vite cache folder `frontend/node_modules/.vite` and rerun `npm run dev`

## API Endpoints (Dev)
- `GET /health` → `{ status, timestamp, environment }`
- `POST /api/chat` → `{ text, emotionContext, voiceId? }` → AI reply (demo or real)
- `POST /api/emotion` → `{ text }` → Emotion classification
- `POST /api/voice/clone` → `{ audioData, label }` → Voice ID (demo returns stub)

## Frontend Pages (initial stubs)
- `/` Landing
- `/how-it-works`
- `/features`
- `/use-cases`
- `/chat` (Chat Dashboard)
- `/demo`

## Demo Assets (optional)
Place MP3s for demo TTS in:
```
backend/demo-assets/audio/
  happy.mp3, sad.mp3, angry.mp3, calm.mp3, neutral.mp3, excited.mp3, fearful.mp3
```
The backend will return URLs like `/demo/audio/happy.mp3` in demo mode.

## Deployment (summary)
- Frontend (Vercel): `frontend/vercel.json` is included. Build uses `npm run build`, output `dist`.
- Backend (Render/Railway): set environment variables from `.env.example`, expose `PORT`.
- CORS: set `FRONTEND_URL` to your Vercel domain.

## Tech Stack
- Frontend: React, Vite, TailwindCSS, Framer Motion, GSAP, React Three Fiber, Lottie, tsParticles
- Backend: Node, Express, Socket.IO, TypeScript
- AI (planned): OpenAI/DeepSeek, HuggingFace, ElevenLabs/Coqui, Whisper/GCP STT
- DB (optional): MongoDB or Firebase

---
Happy building! Open an issue in your tracker or ping the assistant for any error you hit.
