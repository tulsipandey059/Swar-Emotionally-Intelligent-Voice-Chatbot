// setup-env.js
// Creates backend/.env and frontend/.env with provided values
// Usage: node setup-env.js

const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Swar AI Environment Files...\n');

const root = __dirname;

const backendEnv = `# Server Configuration
PORT=8080
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# Database
MONGO_URI=mongodb://127.0.0.1:27017/swar-ai
JWT_SECRET=ebd8d822d7b85d297f2a6c7e5b8353a8c4f2e1a9b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b1c0
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:5173

# AI Services - PRIMARY (YOUR ACTUAL KEYS)
OPENAI_API_KEY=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
ELEVENLABS_API_KEY=sk_40c0f8b6499ee7ceebd027c498e3ba0ab4cca231235c5942
HUGGINGFACE_TOKEN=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

# AI Services - Backup/Free Options
DEEPSEEK_API_KEY=sk-27fc1e458c4a4569beee9afbcf742746
NEWSAPI_KEY=62c11fc1364e4dd79e5725a4389c9600

# Voice Configuration
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM
DEFAULT_VOICE_STABILITY=0.5
DEFAULT_VOICE_SIMILARITY=0.8

# Demo Mode Configuration
DEMO_MODE=false
ENABLE_AI_NEWS=true
NEWS_REFRESH_INTERVAL=120000

# File Upload Configuration
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
AUDIO_FORMATS=mp3,wav,ogg,m4a

# Rate Limiting
RATE_LIMIT_WINDOW=900000
RATE_LIMIT_MAX_REQUESTS=100
`;

const frontendEnv = `# App Configuration
VITE_APP_NAME=Swar AI
VITE_APP_VERSION=1.0.0
VITE_APP_DESCRIPTION=Emotionally Intelligent Voice Chatbot

# API Configuration
VITE_BACKEND_URL=http://localhost:8080
VITE_SOCKET_URL=http://localhost:8080

# Feature Flags
VITE_ENABLE_VOICE_CLONING=true
VITE_ENABLE_EMOTION_DETECTION=true
VITE_ENABLE_3D_VISUALIZATION=true
VITE_DEMO_MODE=false

# UI Configuration
VITE_DEFAULT_THEME=dark
VITE_ENABLE_ANIMATIONS=true
VITE_PARTICLE_COUNT=100

# Audio Configuration
VITE_AUTO_PLAY_AUDIO=true
VITE_VOICE_VOLUME=0.8
VITE_SPEECH_RATE=1.0

# Security
VITE_REFRESH_TOKEN=7b3e9a1d5f8c2e4a6b8d0e2f4a6c8e0b2d4f6a8c0e2b4d6f8a0c2e4b6d8f0

# External Services
VITE_NEWSAPI_KEY=62c11fc1364e4dd79e5725a4389c9600
VITE_ENABLE_NEWS_FEED=true
`;

fs.writeFileSync(path.join(root, 'backend', '.env'), backendEnv);
console.log('✅ Backend .env file created');

fs.writeFileSync(path.join(root, 'frontend', '.env'), frontendEnv);
console.log('✅ Frontend .env file created');

console.log('\n🎉 Environment files created successfully!');
console.log('Next:');
console.log('  1) npm run install:all');
console.log('  2) npm run dev');
