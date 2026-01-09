import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import dotenv from 'dotenv';
import axios from 'axios';
import { setupSocketHandlers } from './socket/socketHandlers';
import path from 'path';
import { fileURLToPath } from 'url';

// Get the current directory name in ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Temporarily disable external voiceHandlers to isolate parse error
// import { handleVoiceClone, handleTextToSpeech } from '../socketHandlers/voiceHandlers.js';

dotenv.config();

const app = express();
const server = createServer(app);

// ✅ CORS - Allow all origins for testing
const io = new SocketServer(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// ✅ Serve static files from the uploads directory
const uploadsDir = path.join(__dirname, '../../uploads');
app.use('/uploads', express.static(uploadsDir));

// ✅ Test route to verify file serving
app.get('/test-audio', (_req, res) => {
  res.sendFile(path.join(uploadsDir, 'audio/happy-response-1.mp3'), (err) => {
    if (err) {
      console.error('Error serving test audio:', err);
      res.status(404).send('Audio file not found');
    }
  });
});

// Using external voiceHandlers imported above

// ✅ Debug route to test HuggingFace availability
app.get('/test-hf', async (_req, res) => {
  try {
    if (!process.env.HUGGINGFACE_TOKEN) {
      return res.status(400).json({ status: '❌ Missing HUGGINGFACE_TOKEN' });
    }
    const response = await axios.post(
      'https://api-inference.huggingface.co/models/j-hartmann/emotion-english-distilroberta-base',
      { inputs: 'This is a quick connectivity test.' },
      {
        headers: {
          Authorization: `Bearer ${process.env.HUGGINGFACE_TOKEN}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      }
    );

    res.json({
      status: '✅ HuggingFace Working',
      topLabel: response.data?.[0]?.[0]?.label,
      score: response.data?.[0]?.[0]?.score
    });
  } catch (error: any) {
    res.status(200).json({
      status: '❌ HuggingFace Failed',
      error: error?.response?.status || error?.message,
      details: error?.response?.data || null
    });
  }
});

// ✅ Debug route to test ElevenLabs availability (safe GET)
app.get('/test-tts', async (_req, res) => {
  try {
    if (!process.env.ELEVENLABS_API_KEY) {
      return res.status(400).json({ status: '❌ Missing ELEVENLABS_API_KEY' });
    }
    const response = await axios.get(
      'https://api.elevenlabs.io/v1/voices',
      {
        headers: { 'Xi-Api-Key': process.env.ELEVENLABS_API_KEY },
        timeout: 10000
      }
    );
    res.json({
      status: '✅ ElevenLabs Auth OK',
      voices: Array.isArray(response.data?.voices) ? response.data.voices.length : undefined,
      hasVoiceId: !!process.env.ELEVENLABS_VOICE_ID
    });
  } catch (error: any) {
    res.status(200).json({
      status: '❌ ElevenLabs Failed',
      error: error?.response?.status || error?.message,
      details: error?.response?.data || null,
      hasApiKey: !!process.env.ELEVENLABS_API_KEY,
      hasVoiceId: !!process.env.ELEVENLABS_VOICE_ID
    });
  }
});

// ✅ Express CORS
app.use(cors({
  origin: "*",
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads', express.static('public/uploads'));

// ✅ Health check route
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Swar AI Server is running',
    timestamp: new Date().toISOString(),
    port: process.env.PORT || 3000,
    mode: 'REAL_APIS'
  });
});

// ✅ Debug route to test OpenAI availability
app.get('/test-ai', async (_req, res) => {
  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: 'Say "Hello World" only' }],
        max_tokens: 10
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      }
    );

    res.json({
      status: '✅ OpenAI Working',
      response: response.data.choices?.[0]?.message?.content,
      model: response.data.model
    });
  } catch (error: any) {
    res.json({
      status: '❌ OpenAI Failed',
      error: error?.message || 'Unknown error',
      apiKey: process.env.OPENAI_API_KEY ? '✅ Present' : '❌ Missing'
    });
  }
});

// ✅ Enhanced Conversation Memory
interface ConversationMemory {
  userId: string;
  messages: Array<{ role: 'user' | 'ai'; content: string; emotion?: string }>;
  context: string[];
  emotionHistory: string[];
}

class ConversationManager {
  private memories: Map<string, ConversationMemory> = new Map();

  getMemory(userId: string): ConversationMemory {
    if (!this.memories.has(userId)) {
      this.memories.set(userId, {
        userId,
        messages: [],
        context: [],
        emotionHistory: []
      });
    }
    return this.memories.get(userId)!;
  }

  addMessage(userId: string, role: 'user' | 'ai', content: string, emotion?: string) {
    const memory = this.getMemory(userId);
    const message: { role: 'user' | 'ai'; content: string; emotion?: string } = { role, content };
    if (emotion !== undefined) {
      message.emotion = emotion;
    }
    memory.messages.push(message);
    
    // Keep only last 8 messages
    if (memory.messages.length > 8) {
      memory.messages.shift();
    }
    
    // Update emotion history
    if (emotion && role === 'user') {
      memory.emotionHistory.push(emotion);
      if (memory.emotionHistory.length > 5) {
        memory.emotionHistory.shift();
      }
    }
    
    // Extract context keywords
    const keywords = this.extractKeywords(content);
    memory.context.push(...keywords);
    
    // Keep context relevant
    if (memory.context.length > 15) {
      memory.context = memory.context.slice(-15);
    }
  }

  private extractKeywords(text: string): string[] {
    const words = text.toLowerCase().split(/\s+/);
    const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them']);
    
    return words.filter(word => 
      word.length > 3 && 
      !stopWords.has(word) &&
      /^[a-zA-Z]+$/.test(word)
    ).slice(0, 5);
  }

  getContextPrompt(userId: string): string {
    const memory = this.getMemory(userId);
    if (memory.messages.length === 0) return '';

    const recentMessages = memory.messages.slice(-4);
    const messageContext = recentMessages.map(msg => 
      `${msg.role === 'user' ? 'User' : 'AI'}: ${msg.content}${msg.emotion ? ` [feeling ${msg.emotion}]` : ''}`
    ).join('\n');

    const dominantEmotion = this.getDominantEmotion(memory.emotionHistory);

    return `
CONVERSATION CONTEXT:
Recent messages:
${messageContext}

User's emotional pattern: ${dominantEmotion}
Topics discussed: ${[...new Set(memory.context.slice(-8))].join(', ')}

IMPORTANT: Reference previous topics naturally. Build on what we were discussing.
`;
  }

  private getDominantEmotion(emotions: string[]): string {
    if (emotions.length === 0) return 'neutral';
    
    const counts: { [key: string]: number } = {};
    emotions.forEach(emotion => {
      counts[emotion] = (counts[emotion] || 0) + 1;
    });
    
    return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
  }

  clearMemory(userId: string) {
    this.memories.delete(userId);
  }
}

setupSocketHandlers(io);

// External voiceHandlers disabled for now

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log('🚀 Swar AI Server running on port', PORT);
  console.log('✅ Mode: REAL_APIS');
  console.log('✅ Health check: http://localhost:' + PORT + '/health');
  console.log('✅ Socket Handlers: REAL AIService wired');
});