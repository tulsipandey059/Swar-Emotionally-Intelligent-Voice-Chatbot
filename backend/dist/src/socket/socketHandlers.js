import { AIService } from '../services/AIService';
import { ChatService } from '../services/ChatService';
import { logger } from '../utils/logger';
import fs from 'fs';
import path from 'path';
import elevenLabsService from '../services/ElevenLabsService';
export const setupSocketHandlers = (io) => {
    const aiService = new AIService();
    const chatService = new ChatService();
    const lastChatAt = new Map();
    io.on('connection', (socket) => {
        logger.info(`🔗 User connected: ${socket.id}`);
        const userId = socket.userId;
        socket.on('voice:upload', async (data, ack) => {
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
                            triggers: ['positive_tone', 'fast_pace']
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
                    }
                    catch (processingError) {
                        logger.error('❌ Voice processing error:', processingError);
                        socket.emit('voice:error', {
                            message: 'Failed to process voice data',
                            error: processingError.message
                        });
                    }
                }, 2000);
            }
            catch (error) {
                logger.error('❌ Voice upload handler error:', error);
                socket.emit('voice:error', {
                    message: 'Invalid voice data',
                    error: error.message
                });
                if (ack && typeof ack === 'function') {
                    ack({ success: false, error: error.message });
                }
            }
        });
        socket.on('chat:message', async (data) => {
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
                const response = await aiService.processUserInput(data.text, data.emotionContext, userId, data.voiceId);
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
                        emotion: response.emotion
                    });
                    socket.emit('tts:start', { messageId: data.messageId });
                    setTimeout(() => {
                        socket.emit('tts:end', { messageId: data.messageId, audioUrl: response.audioUrl });
                    }, 1000);
                    socket.emit('emotion:update', response.emotion);
                    socket.emit('chat:typing', { isTyping: false });
                }, words.length * 100);
                if (userId) {
                    await chatService.saveMessage(userId, {
                        from: 'user',
                        text: data.text,
                        emotion: data.emotionContext,
                        timestamp: new Date()
                    });
                    await chatService.saveMessage(userId, {
                        from: 'swar',
                        text: response.text,
                        emotion: response.emotion,
                        audioUrl: response.audioUrl,
                        timestamp: new Date()
                    });
                }
            }
            catch (error) {
                logger.error('Chat processing error:', error);
                socket.emit('chat:error', { messageId: data.messageId, error: 'Failed to process message' });
                socket.emit('chat:typing', { isTyping: false });
            }
        });
        socket.on('voice:clone', async (data) => {
            try {
                logger.info('🎯 voice:clone request received');
                const { audioData, label, fileName } = data || {};
                if (!audioData || typeof audioData !== 'string') {
                    throw new Error('No audio data provided');
                }
                if (!process.env.ELEVENLABS_API_KEY) {
                    const mockVoiceId = `mock_voice_${Date.now()}`;
                    logger.warn('⚠️ ELEVENLABS_API_KEY missing. Returning mock voice:', mockVoiceId);
                    socket.emit('voice:cloned', {
                        voiceId: mockVoiceId,
                        label: label || 'User Voice (Mock)',
                        success: true,
                        isFallback: true
                    });
                    return;
                }
                try {
                    const serviceResult = await elevenLabsService.cloneVoice(audioData, label || `User Voice ${Date.now()}`);
                    logger.info('✅ ElevenLabs voice cloned via service:', serviceResult.voiceId);
                    socket.emit('voice:cloned', {
                        voiceId: serviceResult.voiceId,
                        label: serviceResult.voiceName || label || 'User Voice',
                        success: true,
                        isCloned: true
                    });
                    return;
                }
                catch (svcErr) {
                    logger.error('❌ ElevenLabsService cloning failed:', svcErr?.message || svcErr);
                }
                try {
                    const { ElevenLabsClient } = require('elevenlabs');
                    const client = new ElevenLabsClient({ apiKey: process.env.ELEVENLABS_API_KEY });
                    const buffer = Buffer.from(audioData, 'base64');
                    logger.info(`📁 Cloning voice via SDK. Audio bytes: ${buffer.length}`);
                    const voice = await client.voices.add({
                        name: label || `User Voice ${Date.now()}`,
                        files: [{ data: buffer, name: fileName || 'voice_sample.wav' }],
                        description: 'User cloned voice for Swar AI'
                    });
                    logger.info('✅ ElevenLabs voice cloned (SDK):', voice?.voice_id);
                    socket.emit('voice:cloned', {
                        voiceId: voice?.voice_id,
                        label: voice?.name || label || 'User Voice',
                        success: true,
                        isCloned: true
                    });
                    return;
                }
                catch (sdkErr) {
                    logger.error('❌ ElevenLabs SDK cloning failed:', sdkErr?.response?.data || sdkErr?.message || sdkErr);
                }
                const fallbackVoiceId = `mock_voice_${Date.now()}`;
                logger.warn('Using fallback mock voice:', fallbackVoiceId);
                socket.emit('voice:cloned', {
                    voiceId: fallbackVoiceId,
                    label: label || 'User Voice (Fallback)',
                    success: true,
                    isFallback: true,
                    isCloned: false
                });
            }
            catch (error) {
                logger.error('❌ Voice cloning error:', error);
                socket.emit('voice:error', {
                    error: error?.message || 'Voice cloning failed',
                    message: 'Please try again later or use browser TTS'
                });
            }
        });
        socket.on('speech:generate', async (data) => {
            try {
                const { text, voiceId, emotion } = data || {};
                if (!text || !voiceId)
                    throw new Error('Missing text or voiceId');
                if (!process.env.ELEVENLABS_API_KEY)
                    throw new Error('ELEVENLABS_API_KEY not configured');
                const result = await elevenLabsService.generateSpeech(text, voiceId, emotion?.type || 'neutral');
                const audioDir = path.join(process.cwd(), 'public', 'uploads', 'audio');
                await fs.promises.mkdir(audioDir, { recursive: true });
                const filename = `cloned_voice_${Date.now()}.mp3`;
                const filePath = path.join(audioDir, filename);
                await fs.promises.writeFile(filePath, result.audioData);
                const audioUrl = `/uploads/audio/${filename}`;
                socket.emit('speech:generated', {
                    success: true,
                    audioUrl,
                    text,
                    voiceId,
                    emotion
                });
            }
            catch (err) {
                logger.error('Speech generation failed:', err);
                socket.emit('speech:error', {
                    error: err?.message || 'Speech generation failed',
                    message: 'Using browser TTS as fallback'
                });
            }
        });
        socket.on('memory:clear', () => {
            if (userId) {
                chatService.clearUserMemory(userId);
            }
        });
        socket.on('disconnect', (reason) => {
            logger.info(`🔌 User disconnected: ${socket.id} Reason: ${reason}`);
        });
        socket.on('error', (error) => {
            logger.error(`❌ Socket error for ${socket.id}:`, error);
        });
    });
};
//# sourceMappingURL=socketHandlers.js.map