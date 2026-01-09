// src/services/AIService.ts - COMPLETE FIXED VERSION
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import CoquiService from '../services/CoquiService.js';
import FirebaseService from './database/firebase.js';

interface EmotionData {
  type: string;
  confidence: number;
  intensity: number;
  triggers: string[];
  score?: number;
  color?: string;
  emoji?: string;
}

interface AIResponse {
  text: string;
  emotion: EmotionData;
  audioUrl?: string;
  timestamp: Date;
  persona?: string;
  voiceId?: string;
}

class AIService {
  private conversationContext: Map<string, any>;
  private emotionalResponses: Record<string, {text: string, audioUrl: string}[]>;
  private useOpenAI: boolean;

  constructor() {
    this.conversationContext = new Map();
    this.useOpenAI = false;
    
    this.emotionalResponses = {
      happy: [
        {
          text: "That's awesome! Glad to hear that. 😊 What's making you so happy?",
          audioUrl: "/uploads/audio/happy-response-1.mp3"
        },
        {
          text: "Wow, congratulations! You must've worked really hard.",
          audioUrl: "/uploads/audio/happy-response-2.mp3"
        },
        {
          text: "That's great — enjoy your success, you earned it.",
          audioUrl: "/uploads/audio/happy-response-3.mp3"
        }
      ],
      sad: [
        {
          text: "Oh no, I'm sorry to hear that. What happened?",
          audioUrl: "/uploads/audio/sad-response-1.mp3"
        },
        {
          text: "That's okay. Sometimes we fail, but that's how we grow.",
          audioUrl: "/uploads/audio/sad-response-2.mp3"
        },
        {
          text: "I know. Take it easy today — you'll bounce back stronger. 💙",
          audioUrl: "/uploads/audio/sad-response-3.mp3"
        }
      ],
      angry: [
        {
          text: "I can sense that. Want to tell me what made you angry?",
          audioUrl: "/uploads/audio/angry-response-1.mp3"
        },
        {
          text: "That's really frustrating. I'd be upset too.",
          audioUrl: "/uploads/audio/angry-response-2.mp3"
        },
        {
          text: "That's rough. Maybe talk to them calmly later when you've cooled down. 😔",
          audioUrl: "/uploads/audio/angry-response-3.mp3"
        }
      ],
      fearful: [
        {
          text: "It's okay to feel scared. What part worries you the most?",
          audioUrl: "/uploads/audio/fearful-response-1.mp3"
        },
        {
          text: "That's a common fear — but you'll do fine once you start.",
          audioUrl: "/uploads/audio/fearful-response-2.mp3"
        },
        {
          text: "Take a deep breath, smile, and remember you know your stuff. You've got this. 💪",
          audioUrl: "/uploads/audio/fearful-response-3.mp3"
        }
      ],
      calm: [
        {
          text: "That's wonderful. Peaceful days are rare! What's keeping you so relaxed?",
          audioUrl: "/uploads/audio/calm-response-1.mp3"
        },
        {
          text: "Nice! That's a great way to center yourself.",
          audioUrl: "/uploads/audio/calm-response-2.mp3"
        },
        {
          text: "Keep it up — your energy feels balanced and light. 🌿",
          audioUrl: "/uploads/audio/calm-response-3.mp3"
        }
      ],
      love: [
        {
          text: "Aww, that's sweet! Who's the lucky person?",
          audioUrl: "/uploads/audio/love-response-1.mp3"
        },
        {
          text: "Sounds like your heart's full. Have you told them?",
          audioUrl: "/uploads/audio/love-response-2.mp3"
        },
        {
          text: "That's okay — when the time feels right, your heart will speak naturally. 💖",
          audioUrl: "/uploads/audio/love-response-3.mp3"
        }
      ],
      surprised: [
        {
          text: "Wow, that's incredible! How do you feel?",
          audioUrl: "/uploads/audio/surprised-response-1.mp3"
        },
        {
          text: "Haha, good surprises are the best!",
          audioUrl: "/uploads/audio/surprised-response-2.mp3"
        },
        {
          text: "Sometimes life gives us the best gifts when we least expect them. 🎉",
          audioUrl: "/uploads/audio/surprised-response-3.mp3"
        }
      ],
      disgust: [
        {
          text: "Oh yikes! What was wrong with it?",
          audioUrl: "/uploads/audio/disgust-response-1.mp3"
        },
        {
          text: "That's gross! You should complain about it.",
          audioUrl: "/uploads/audio/disgust-response-2.mp3"
        },
        {
          text: "Hopefully, they'll fix it soon — you deserve a proper meal. 😖",
          audioUrl: "/uploads/audio/disgust-response-3.mp3"
        }
      ],
      neutral: [
        {
          text: "That's good. Anything special going on or just a usual day?",
          audioUrl: "/uploads/audio/neutral-response-1.mp3"
        },
        {
          text: "Sometimes normal days are the best ones.",
          audioUrl: "/uploads/audio/neutral-response-2.mp3"
        },
        {
          text: "Exactly — peace in simplicity is underrated. 🙂",
          audioUrl: "/uploads/audio/neutral-response-3.mp3"
        }
      ]
    };
    
    console.log('🚀 AI Service initialized with MANUAL AUDIO FILES');
  }

  async processUserInput(input: string, emotionContext: any, userId?: string, voiceId?: string): Promise<AIResponse> {
    console.log('\n🎯 ========== AI SERVICE PROCESSING ==========');
    console.log('📥 Input:', input);
    console.log('🎭 Emotion context:', emotionContext?.type);
    console.log('👤 User ID:', userId);
    console.log('🔊 Voice ID:', voiceId);
    
    try {
      const detectedEmotion = this.detectEmotionFromInput(input);
      console.log('🎭 Detected emotion from input:', detectedEmotion);
      
      const responseData = this.getConsistentResponse(input, detectedEmotion);
      console.log('✅ AI Response:', responseData.text);
      console.log('🎵 Manual Audio URL:', responseData.audioUrl);

      // Test if audio file exists
      await this.testAudioFile(responseData.audioUrl);

      const emotion = {
        type: detectedEmotion,
        confidence: 0.9,
        intensity: 0.8,
        triggers: this.extractTriggers(input),
        score: 0.9,
        color: this.getEmotionColor(detectedEmotion),
        emoji: this.getEmotionEmoji(detectedEmotion)
      };

      const resolvedVoiceId = voiceId || 'default_voice';
      const userIdentifier = userId || 'default_user';

      const audioUrl = responseData.audioUrl;
      console.log('🎵 Using MANUAL Audio:', audioUrl);

      try {
        if (userIdentifier && userIdentifier !== 'default_user') {
          const convId = `conv_${Date.now()}`;
          
          const userMessage = {
            text: input,
            emotion: emotion,
            isUser: true,
            conversationId: convId,
            timestamp: new Date()
          };
          
          const aiMessage = {
            text: responseData.text,
            emotion: emotion,
            isUser: false,
            conversationId: convId,
            audioUrl: audioUrl,
            voiceId: resolvedVoiceId,
            timestamp: new Date()
          };
          
          await FirebaseService.storeChatMessage(userIdentifier, userMessage);
          await FirebaseService.storeChatMessage(userIdentifier, aiMessage);
          console.log('✅ Conversation stored');
        }
      } catch (logErr) {
        console.warn('💾 Chat logging skipped');
      }
      
      console.log('🎉 ========== AI PROCESSING COMPLETE ==========\n');
      
      return {
        text: responseData.text,
        emotion,
        audioUrl: audioUrl,
        timestamp: new Date(),
        persona: 'friendly',
        voiceId: resolvedVoiceId
      };
      
    } catch (error: any) {
      console.error('❌ AI processing failed:', error);
      return this.getEmergencyFallback(input);
    }
  }

  // Test if audio file exists
  private async testAudioFile(audioUrl: string): Promise<void> {
    try {
      const fullUrl = `http://localhost:3000${audioUrl}`;
      console.log('🔍 Testing audio file:', fullUrl);
      
      const response = await fetch(fullUrl, { method: 'HEAD' });
      if (response.ok) {
        console.log('✅ Audio file exists and is accessible');
      } else {
        console.error('❌ Audio file not found:', response.status);
      }
    } catch (error) {
      console.error('❌ Audio file test failed:', error);
    }
  }

  private getConsistentResponse(input: string, emotion: string): {text: string, audioUrl: string} {
    const lowerInput = input.toLowerCase().trim();
    
    const exactMatches: Record<string, {text: string, audioUrl: string}> = {
      "i'm feeling happy today!": {
        text: "That's awesome! Glad to hear that. 😊 What's making you so happy?",
        audioUrl: "/uploads/audio/happy-response-1.mp3"
      },
      "i got good marks in my exams!": {
        text: "Wow, congratulations! You must've worked really hard.",
        audioUrl: "/uploads/audio/happy-response-2.mp3"
      },
      "i'm feeling sad today.": {
        text: "Oh no, I'm sorry to hear that. What happened?",
        audioUrl: "/uploads/audio/sad-response-1.mp3"
      },
      "i didn't score well in my exams.": {
        text: "That's okay. Sometimes we fail, but that's how we grow.",
        audioUrl: "/uploads/audio/sad-response-2.mp3"
      },
      "i'm really angry right now.": {
        text: "I can sense that. Want to tell me what made you angry?",
        audioUrl: "/uploads/audio/angry-response-1.mp3"
      },
      "my project partner didn't do their part.": {
        text: "That's really frustrating. I'd be upset too.",
        audioUrl: "/uploads/audio/angry-response-2.mp3"
      },
      "you won't believe it — i got selected!": {
        text: "Wow, that's incredible! How do you feel?",
        audioUrl: "/uploads/audio/surprised-response-1.mp3"
      },
      "totally didn't expect it.": {
        text: "Sometimes life gives us the best gifts when we least expect them. 🎉",
        audioUrl: "/uploads/audio/surprised-response-3.mp3"
      },
      "ugh, the food in the cafeteria was awful today.": {
        text: "Oh yikes! What was wrong with it?",
        audioUrl: "/uploads/audio/disgust-response-1.mp3"
      },
      "it tasted so bad, i couldn't finish it.": {
        text: "That's gross! You should complain about it.",
        audioUrl: "/uploads/audio/disgust-response-2.mp3"
      },
      "i'm feeling calm today.": {
        text: "That's wonderful. Peaceful days are rare! What's keeping you so relaxed?",
        audioUrl: "/uploads/audio/calm-response-1.mp3"
      },
      "i'm scared about my presentation.": {
        text: "It's okay to feel scared. What part worries you the most?",
        audioUrl: "/uploads/audio/fearful-response-1.mp3"
      },
      "i really love someone.": {
        text: "Aww, that's sweet! Who's the lucky person?",
        audioUrl: "/uploads/audio/love-response-1.mp3"
      },
      "i'm okay, just normal today.": {
        text: "That's good. Anything special going on or just a usual day?",
        audioUrl: "/uploads/audio/neutral-response-1.mp3"
      }
    };

    for (const [pattern, response] of Object.entries(exactMatches)) {
      if (lowerInput === pattern.toLowerCase()) {
        console.log('🎯 Exact match found:', pattern);
        return response;
      }
    }

    for (const [pattern, response] of Object.entries(exactMatches)) {
      if (lowerInput.includes(pattern.toLowerCase().substring(0, 10))) {
        console.log('🎯 Partial match found:', pattern);
        return response;
      }
    }

    const responses = this.emotionalResponses[emotion] || this.emotionalResponses.neutral;
    console.log('🎯 Using default response for emotion:', emotion);
    return responses[0];
  }

  private detectEmotionFromInput(input: string): string {
    const lowerInput = input.toLowerCase().trim();
    
    if (lowerInput.includes('happy') || lowerInput.includes('good marks') || lowerInput.includes('congrat') || lowerInput.includes('selected')) {
      return 'happy';
    }
    if (lowerInput.includes('sad') || lowerInput.includes("didn't score") || lowerInput.includes('fail') || lowerInput.includes('hurt')) {
      return 'sad';
    }
    if (lowerInput.includes('angry') || lowerInput.includes('frustrated') || lowerInput.includes('annoyed') || lowerInput.includes('project partner')) {
      return 'angry';
    }
    if (lowerInput.includes('scared') || lowerInput.includes('nervous') || lowerInput.includes('presentation') || lowerInput.includes('afraid')) {
      return 'fearful';
    }
    if (lowerInput.includes('calm') || lowerInput.includes('peaceful') || lowerInput.includes('meditating') || lowerInput.includes('relaxed')) {
      return 'calm';
    }
    if (lowerInput.includes('love') || lowerInput.includes('someone') || lowerInput.includes('special person')) {
      return 'love';
    }
    if (lowerInput.includes('surprised') || lowerInput.includes('selected') || lowerInput.includes("didn't expect") || lowerInput.includes('believe')) {
      return 'surprised';
    }
    if (lowerInput.includes('disgust') || lowerInput.includes('awful') || lowerInput.includes('gross') || lowerInput.includes('tasted bad') || lowerInput.includes('cafeteria')) {
      return 'disgust';
    }
    
    return 'neutral';
  }

  private getEmotionColor(emotion: string): string {
    const colors: Record<string, string> = {
      happy: 'from-green-500/20 to-emerald-500/20 border-green-500/30',
      sad: 'from-blue-500/20 to-indigo-500/20 border-blue-500/30',
      angry: 'from-red-500/20 to-orange-500/20 border-red-500/30',
      neutral: 'from-slate-500/20 to-gray-500/20 border-slate-500/30',
      fearful: 'from-yellow-500/20 to-amber-500/20 border-yellow-500/30',
      love: 'from-pink-500/20 to-rose-500/20 border-pink-500/30',
      surprised: 'from-purple-500/20 to-violet-500/20 border-purple-500/30',
      disgust: 'from-green-600/20 to-lime-500/20 border-green-600/30',
      calm: 'from-cyan-500/20 to-blue-500/20 border-cyan-500/30'
    };
    return colors[emotion] || colors.neutral;
  }

  private getEmotionEmoji(emotion: string): string {
    const emojis: Record<string, string> = {
      happy: '😄',
      sad: '😢',
      angry: '😠',
      neutral: '😐',
      fearful: '😨',
      love: '❤️',
      surprised: '😲',
      disgust: '😖',
      calm: '😌'
    };
    return emojis[emotion] || emojis.neutral;
  }

  private extractTriggers(text: string): string[] {
    const triggers: string[] = [];
    const words = text.toLowerCase().split(/\s+/);
    
    const emotionKeywords = {
      happy: ['happy', 'excited', 'great', 'wonderful', 'amazing', 'love', 'good', 'awesome', 'congratulations', 'selected'],
      sad: ['sad', 'depressed', 'lonely', 'miss', 'hurt', 'cry', 'fail', 'low', "didn't score"],
      angry: ['angry', 'mad', 'hate', 'frustrated', 'annoying', 'upset', 'furious', 'project partner'],
      fearful: ['scared', 'afraid', 'worried', 'anxious', 'nervous', 'fear', 'presentation'],
      love: ['love', 'loving', 'care', 'miss', 'adore', 'cherish', 'someone special'],
      surprised: ['surprised', 'shocked', 'amazed', 'unexpected', 'wow', "didn't expect", 'selected'],
      disgust: ['disgust', 'gross', 'awful', 'horrible', 'yuck', 'hate', 'cafeteria', 'tasted bad']
    };

    Object.entries(emotionKeywords).forEach(([emotion, keywords]) => {
      if (keywords.some(keyword => words.includes(keyword))) {
        triggers.push(emotion);
      }
    });

    return triggers.length > 0 ? triggers : ['neutral'];
  }

  private getEmergencyFallback(input: string): AIResponse {
    const emotion = this.detectEmotionFromInput(input);
    const responseData = this.getConsistentResponse(input, emotion);
    
    return {
      text: responseData.text,
      emotion: {
        type: emotion,
        confidence: 0.8,
        intensity: 0.7,
        triggers: this.extractTriggers(input),
        color: this.getEmotionColor(emotion),
        emoji: this.getEmotionEmoji(emotion)
      },
      audioUrl: responseData.audioUrl,
      timestamp: new Date(),
      persona: 'friendly'
    };
  }

  async getOpenAIResponse(input: string, emotion: any, userId?: string): Promise<string> {
    console.log('⚠️ OpenAI disabled, using consistent fallback');
    const detectedEmotion = this.detectEmotionFromInput(input);
    const responseData = this.getConsistentResponse(input, detectedEmotion);
    return responseData.text;
  }

  shouldUsePrebuiltResponse(input: string, detectedEmotion: string): boolean {
    const lowerInput = input.toLowerCase();
    const emotionalPatterns = [
      /\b(i'm|i am|feeling|feel)\s+(happy|sad|angry|mad|frustrated|calm|peaceful|scared|afraid|anxious|nervous|worried|good|great|excited|love|like|disgust|hate)\b/i,
      /\b(so|very|really)\s+(happy|sad|angry|mad|frustrated|calm|scared|afraid|anxious|nervous|good|great)\b/i,
    ];
    return emotionalPatterns.some(pattern => pattern.test(lowerInput)) && detectedEmotion !== 'neutral';
  }

  getPrebuiltResponse(emotion: string): {text: string, audioUrl: string} {
    const responses = this.emotionalResponses[emotion] || this.emotionalResponses.neutral;
    return responses[0];
  }

  getEmotionalFallback(input: string, emotion: any): AIResponse {
    const detectedEmotion = this.detectEmotionFromInput(input);
    const responseData = this.getPrebuiltResponse(detectedEmotion);
    
    return {
      text: responseData.text,
      emotion: {
        type: detectedEmotion,
        confidence: 0.8,
        intensity: 0.7,
        triggers: this.extractTriggers(input),
        color: this.getEmotionColor(detectedEmotion),
        emoji: this.getEmotionEmoji(detectedEmotion)
      },
      audioUrl: responseData.audioUrl,
      timestamp: new Date(),
      persona: 'friendly',
      voiceId: undefined
    };
  }

  generateFallbackAudio(text: string, emotion: EmotionData): string {
    return '';
  }
}

const aiService = new AIService();
export default aiService;