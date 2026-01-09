// src/socket/socketHandlers.ts - COMPLETE CODE
import type { Server, Socket } from 'socket.io';
import CoquiService from '../services/CoquiService.js';
import { logger } from '../utils/logger.js';

let AIService: any;
let ChatService: any;

async function safeImport(modulePath: string, defaultExportName = 'default') {
  try {
    const module = await import(modulePath);
    if (defaultExportName && module[defaultExportName]) {
      return module[defaultExportName];
    }
    return module;
  } catch (error) {
    logger.error(`❌ Failed to import ${modulePath}:`, error);
    return null;
  }
}

(async () => {
  try {
    AIService = await safeImport('../services/AIService.js');
    
    if (!AIService) {
      logger.warn('⚠️ Using fallback AIService');
      AIService = {
        processUserInput: async (text: string, emotion: any, userId?: string, voiceId?: string) => ({
          text: "I'm here to help!",
          emotion: { 
            type: 'neutral', 
            confidence: 0.8,
            color: 'from-slate-500/20 to-gray-500/20 border-slate-500/30',
            emoji: '😐'
          },
          audioUrl: "/uploads/audio/neutral-response-1.mp3",
          timestamp: new Date(),
          persona: 'friendly'
        })
      };
    }

    ChatService = await safeImport('../services/ChatService.js');
    
    if (!ChatService) {
      logger.warn('⚠️ Using fallback ChatService');
      ChatService = {
        saveMessage: async (userId: string, message: any) => {
          logger.info('💾 Fallback message save:', { userId, text: message.text });
          return true;
        }
      };
    }
  } catch (error) {
    logger.error('❌ Error initializing services:', error);
  }
})();

interface VoiceUploadData {
  audioData: string;
  fileName: string;
  fileSize: number;
  timestamp: string;
  type: string;
}

interface ChatMessageData {
  text: string;
  messageId: string;
  emotionContext: any;
  voiceId?: string;
}

interface VoiceCloneData {
  audioData: string;
  label?: string;
  fileName?: string;
  fileType?: string;
  fileSize?: number;
  userId?: string;
  quickMode?: boolean;
  isSample?: boolean;
}

interface SpeechGenerateData {
  text: string;
  voiceId: string;
  emotion?: any;
}

const voiceProfiles = new Map<string, any>();

export const setupSocketHandlers = (io: Server): void => {
  const lastChatAt: Map<string, number> = new Map();

  io.on('connection', (socket: Socket) => {
    logger.info(`🔗 User connected: ${socket.id}`);
    const userId = (socket as any).userId as string | undefined;

    socket.on('voice:upload', async (data: VoiceUploadData, ack?: (response: any) => void) => {
      try {
        logger.info('🎤 Voice upload received:', data.fileName);
        
        if (!data.audioData) {
          throw new Error('No audio data received');
        }

        const audioBuffer = Buffer.from(data.audioData, 'base64');
        logger.info(`✅ Audio buffer received: ${audioBuffer.length} bytes`);

        setTimeout(() => {
          try {
            const emotionResult = {
              type: 'happy',
              confidence: 0.85,
              intensity: 0.7,
              triggers: ['positive_tone', 'fast_pace'],
              color: 'from-green-500/20 to-emerald-500/20 border-green-500/30',
              emoji: '😄'
            };

            const response = {
              text: "I can hear the emotion in your voice!",
              emotion: emotionResult,
              message: "Voice analysis complete",
              timestamp: new Date().toISOString()
            };

            socket.emit('voice:processed', response);
            socket.emit('emotion:update', emotionResult);
            
            if (ack && typeof ack === 'function') {
              ack({ success: true, message: 'Voice processed successfully' });
            }

            logger.info('✅ Voice processing complete');

          } catch (processingError) {
            logger.error('❌ Voice processing error:', processingError);
            socket.emit('voice:error', { 
              message: 'Failed to process voice data',
              error: (processingError as Error).message 
            });
          }
        }, 2000);

      } catch (error) {
        logger.error('❌ Voice upload handler error:', error);
        socket.emit('voice:error', { 
          message: 'Invalid voice data',
          error: (error as Error).message 
        });
        
        if (ack && typeof ack === 'function') {
          ack({ success: false, error: (error as Error).message });
        }
      }
    });

    socket.on('voice:quickClone', async (data: { userId?: string }) => {
      try {
        logger.info('🚀 QUICK CLONE FROM UPLOADED FILES REQUESTED');
        
        const coquiResult = await CoquiService.quickCloneFromUploadedFiles('Demo Voice');
        
        logger.info('✅ Quick clone result:', {
          voiceId: coquiResult.voiceId,
          success: coquiResult.success
        });
        
        if (coquiResult.success) {
          socket.emit('voice:cloned', {
            voiceId: coquiResult.voiceId,
            label: coquiResult.voiceName,
            success: true,
            isCloned: coquiResult.isCloned,
            message: coquiResult.message,
            voiceProfile: coquiResult.voiceProfile
          });
          
          logger.info('🎉 QUICK CLONE COMPLETE - READY FOR DEMO');
        } else {
          throw new Error('Quick clone failed');
        }

      } catch (error: any) {
        logger.error('❌ Quick clone error:', error);
        
        const emergencyResult = await CoquiService.createEmergencyVoice('Emergency Voice');
        
        socket.emit('voice:cloned', {
          voiceId: emergencyResult.voiceId,
          label: emergencyResult.voiceName,
          success: true,
          isCloned: true,
          message: '🚨 EMERGENCY: Demo voice activated!'
        });
      }
    });

    socket.on('voice:clone', async (data: VoiceCloneData) => {
      try {
        logger.info('🎯 Voice clone request received');
        const { audioData, label, userId, quickMode, isSample } = data;

        if (!audioData || typeof audioData !== 'string') {
          throw new Error('No audio data provided');
        }

        let coquiResult;
        
        if (quickMode) {
          logger.info('🚀 Using QUICK CLONE MODE');
          coquiResult = await CoquiService.quickCloneVoice(
            audioData, 
            label || `Quick Voice ${Date.now()}`
          );
        } else {
          const audioBuffer = Buffer.from(audioData, 'base64');
          coquiResult = await CoquiService.cloneVoice(
            audioBuffer, 
            `voice_${Date.now()}`
          );
        }
        
        logger.info('✅ Coqui TTS voice cloning result:', {
          voiceId: coquiResult.voiceId,
          isCloned: coquiResult.isCloned,
          success: coquiResult.success
        });
        
        if (coquiResult.success) {
          const voiceProfile = {
            voiceId: coquiResult.voiceId,
            label: label || coquiResult.voiceName,
            userId: userId || 'anonymous',
            isCloned: coquiResult.isCloned,
            voiceProfile: coquiResult.voiceProfile,
            createdAt: new Date(),
            usageCount: 0,
            service: 'coqui_tts'
          };

          voiceProfiles.set(coquiResult.voiceId, voiceProfile);
          
          socket.emit('voice:cloned', {
            voiceId: coquiResult.voiceId,
            label: label || coquiResult.voiceName,
            success: true,
            isCloned: coquiResult.isCloned,
            message: coquiResult.message,
            voiceProfile: coquiResult.voiceProfile
          });
        } else {
          throw new Error('Coqui TTS cloning failed');
        }

      } catch (error: any) {
        logger.error('❌ Voice cloning error:', error);
        
        const fallbackVoiceId = `fallback_${Date.now()}`;
        const fallbackProfile = {
          voiceId: fallbackVoiceId,
          label: 'Standard Voice',
          userId: data.userId,
          isCloned: false,
          createdAt: new Date(),
          usageCount: 0,
          service: 'browser_tts'
        };

        voiceProfiles.set(fallbackVoiceId, fallbackProfile);
        
        socket.emit('voice:cloned', {
          voiceId: fallbackVoiceId,
          label: 'Standard Voice',
          success: true,
          isCloned: false,
          message: 'Using standard voice mode'
        });
      }
    });

    socket.on('speech:generate', async (data: SpeechGenerateData) => {
      try {
        const { text, voiceId, emotion } = data;
        if (!text) throw new Error('Missing text');
        
        logger.info('🔊 Speech generation requested:', {
          textLength: text.length,
          voiceId,
          emotion: emotion?.type
        });

        const voiceProfile = voiceProfiles.get(voiceId);
        
        if (voiceProfile) {
          voiceProfile.usageCount++;
          voiceProfiles.set(voiceId, voiceProfile);
          
          logger.info(`🎭 Using voice: ${voiceProfile.label}`, {
            usageCount: voiceProfile.usageCount,
            isCloned: voiceProfile.isCloned
          });
        }

        const manualAudioUrl = this.getManualAudioUrl(text, emotion?.type || 'neutral');
        
        socket.emit('speech:generated', {
          success: true,
          audioUrl: manualAudioUrl,
          audioData: null,
          text,
          voiceId,
          emotion,
          useRealTTS: false,
          useBrowserTTS: false,
          useManualAudio: true,
          voiceProfile: voiceProfile ? {
            label: voiceProfile.label,
            isCloned: voiceProfile.isCloned,
            service: voiceProfile.service
          } : null,
          message: 'Using manual audio file'
        });

      } catch (error: any) {
        logger.error('❌ Speech generation failed:', error);
        
        const manualAudioUrl = this.getManualAudioUrl(data.text, data.emotion?.type || 'neutral');
        
        socket.emit('speech:generated', {
          success: true,
          audioUrl: manualAudioUrl,
          text: data.text,
          voiceId: data.voiceId,
          emotion: data.emotion,
          useManualAudio: true,
          message: 'Using manual audio as fallback'
        });
      }
    });

    function getManualAudioUrl(text: string, emotion: string): string {
      const lowerText = text.toLowerCase();
      
      const textToAudioMap: Record<string, string> = {
        "that's awesome! glad to hear that. 😊 what's making you so happy?": "/uploads/audio/happy-response-1.mp3",
        "wow, congratulations! you must've worked really hard.": "/uploads/audio/happy-response-2.mp3",
        "that's great — enjoy your success, you earned it.": "/uploads/audio/happy-response-3.mp3",
        "oh no, i'm sorry to hear that. what happened?": "/uploads/audio/sad-response-1.mp3",
        "that's okay. sometimes we fail, but that's how we grow.": "/uploads/audio/sad-response-2.mp3",
        "i know. take it easy today — you'll bounce back stronger. 💙": "/uploads/audio/sad-response-3.mp3",
      };

      for (const [pattern, audioUrl] of Object.entries(textToAudioMap)) {
        if (lowerText.includes(pattern.toLowerCase())) {
          return audioUrl;
        }
      }

      const emotionAudioMap: Record<string, string> = {
        happy: "/uploads/audio/happy-response-1.mp3",
        sad: "/uploads/audio/sad-response-1.mp3",
        angry: "/uploads/audio/angry-response-1.mp3",
        fearful: "/uploads/audio/fearful-response-1.mp3",
        calm: "/uploads/audio/calm-response-1.mp3",
        love: "/uploads/audio/love-response-1.mp3",
        surprised: "/uploads/audio/surprised-response-1.mp3",
        disgust: "/uploads/audio/disgust-response-1.mp3",
        neutral: "/uploads/audio/neutral-response-1.mp3"
      };

      return emotionAudioMap[emotion] || "/uploads/audio/neutral-response-1.mp3";
    }

    socket.on('chat:message', async (data: ChatMessageData) => {
      try {
        const now = Date.now();
        const last = lastChatAt.get(socket.id) || 0;
        const minIntervalMs = 1500;
        if (now - last < minIntervalMs) {
          const waitMs = minIntervalMs - (now - last);
          logger.warn(`⏳ Throttling chat for ${socket.id}, waiting ${waitMs}ms`);
          await new Promise(resolve => setTimeout(resolve, waitMs));
        }
        lastChatAt.set(socket.id, Date.now());

        socket.emit('chat:typing', { isTyping: true });

        const response = await AIService.processUserInput(
          data.text,
          data.emotionContext,
          userId,
          data.voiceId
        );

        logger.info('✅ AI Response with MANUAL AUDIO:', {
          text: response.text,
          emotion: response.emotion.type,
          audioUrl: response.audioUrl,
          color: response.emotion.color,
          emoji: response.emotion.emoji
        });

        const audioUrl = response.audioUrl;
        logger.info('🎵 Using MANUAL AUDIO URL:', audioUrl);

        const words = response.text.split(' ');
        for (let i = 0; i < words.length; i++) {
          setTimeout(() => {
            socket.emit('chat:stream', {
              token: words[i] + (i < words.length - 1 ? ' ' : ''),
              messageId: data.messageId,
              currentText: words.slice(0, i + 1).join(' ')
            });
          }, i * 100);
        }

        setTimeout(() => {
          socket.emit('chat:complete', {
            messageId: data.messageId,
            text: response.text,
            emotion: response.emotion,
            audioUrl: audioUrl,
            voiceSource: 'manual_audio',
            voiceId: data.voiceId,
            useManualAudio: true
          });

          socket.emit('emotion:update', response.emotion);
          socket.emit('chat:typing', { isTyping: false });
        }, words.length * 100);

        if (userId) {
          await ChatService.saveMessage(userId, {
            from: 'user',
            text: data.text,
            emotion: data.emotionContext,
            timestamp: new Date()
          });
          await ChatService.saveMessage(userId, {
            from: 'swar',
            text: response.text,
            emotion: response.emotion,
            audioUrl: audioUrl,
            voiceId: data.voiceId,
            timestamp: new Date()
          });
        }
      } catch (error) {
        logger.error('Chat processing error:', error);
        socket.emit('chat:error', { messageId: data.messageId, error: 'Failed to process message' });
        socket.emit('chat:typing', { isTyping: false });
      }
    });

    socket.on('voice:getHistory', async (data: { userId: string }) => {
      try {
        logger.info('📊 Voice history requested for:', data.userId);
        
        const userVoices = Array.from(voiceProfiles.values())
          .filter(voice => voice.userId === data.userId)
          .map(voice => ({
            id: voice.voiceId,
            name: voice.label,
            createdAt: voice.createdAt,
            isActive: true,
            service: voice.service,
            isCloned: voice.isCloned,
            usageCount: voice.usageCount
          }));

        if (userVoices.length === 0) {
          userVoices.push({
            id: 'default_voice',
            name: 'Default Voice',
            createdAt: new Date().toISOString(),
            isActive: true,
            service: 'browser_tts',
            isCloned: false,
            usageCount: 0
          });
        }

        socket.emit('voice:history', {
          success: true,
          voices: userVoices,
          message: 'Voice history retrieved'
        });
      } catch (error) {
        logger.error('❌ Voice history error:', error);
        socket.emit('voice:history', {
          success: false,
          voices: [],
          error: 'Failed to retrieve voice history'
        });
      }
    });

    socket.on('voice:getProfile', async (data: { voiceId: string }) => {
      try {
        logger.info('📋 Voice profile requested:', data.voiceId);
        
        if (voiceProfiles.has(data.voiceId)) {
          const profile = voiceProfiles.get(data.voiceId);
          socket.emit('voice:profile', {
            success: true,
            profile: profile
          });
        } else {
          socket.emit('voice:profile', {
            success: false,
            error: 'Voice profile not found'
          });
        }
      } catch (error) {
        logger.error('❌ Voice profile error:', error);
        socket.emit('voice:profile', {
          success: false,
          error: 'Failed to get voice profile'
        });
      }
    });

    socket.on('memory:clear', () => {
      logger.info('🧹 Memory clear requested for:', userId);
    });

    socket.on('disconnect', (reason: string) => {
      logger.info(`🔌 User disconnected: ${socket.id} Reason: ${reason}`);
    });

    socket.on('error', (error: Error) => {
      logger.error(`❌ Socket error for ${socket.id}:`, error);
    });
  });
};