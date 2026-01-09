import axios from 'axios';
import { logger } from '../utils/logger';
import fs from 'fs';
import path from 'path';
export class AIService {
    constructor() {
        this.conversationContext = new Map();
        this.emotionalResponses = {
            happy: [
                "Hey there! You sound cheerful today 😊",
                "Hello! Always good to see you smiling!",
                "That's great to hear! Keep that energy up 🌞",
                "Congratulations! You totally earned it 🎉",
                "That must've been fun — good times always help!",
                "I can tell! It's nice to see you in a good mood.",
                "I knew you would! Well done 👍",
                "That's amazing! You totally deserve it! 🎉",
                "That's so nice! Someone really thought of you.",
                "It's real! Enjoy the moment while it lasts. 🌟"
            ],
            sad: [
                "I'm sorry you're feeling low. Want to talk about it?",
                "That's okay, it happens. You can always try again.",
                "That's understandable. Memories keep us close.",
                "I get it. Take a small break, you'll feel better soon.",
                "You're not alone. I'm right here with you.",
                "Some days are like that, but it'll pass. Hang in there.",
                "It's okay, rest a bit — your energy will come back.",
                "That sounds really tough. It's okay to feel sad sometimes.",
                "I understand this is hard. Would you like to talk about it?",
                "Your feelings are completely valid. Take your time."
            ],
            angry: [
                "I get it. Let's take a deep breath for a second.",
                "That can be tough. Try not to let it get to you too much.",
                "Arguments hurt. Maybe things will calm down later.",
                "Maybe step away for a bit — space helps sometimes.",
                "It's frustrating, I understand. You're doing your best.",
                "That's rough. Want to figure it out together?",
                "It's okay. Breathe, we'll take it one step at a time.",
                "That sounds really frustrating. Want to vent about it?",
                "Anger is a natural response. What specifically upset you?",
                "I hear your frustration. Let's work through this together."
            ],
            fearful: [
                "You're safe right now. Try to take slow breaths.",
                "It's okay to feel nervous. You've got this.",
                "Don't worry, you'll do fine. Just stay calm and review.",
                "Then you'll learn and improve next time. It's not the end.",
                "It's okay, start small — your voice matters.",
                "Try to relax your mind. I'll stay here till you feel better.",
                "Everything will settle down. Just trust the process.",
                "I understand feeling scared. You're safe here. 🛡️",
                "That sounds worrying. What's making you feel anxious?",
                "It's okay to be afraid. Let's face this together."
            ],
            calm: [
                "Hey! How are you doing today?",
                "Morning! Hope your day starts easy and calm 🌤️",
                "I'm here and ready to listen. How about you?",
                "Glad to hear that. Let's keep it that way.",
                "Just waiting to chat with you 😄",
                "Sure! Did you know calm minds think clearer?",
                "That's nice — it's good to slow down sometimes.",
                "I love this peaceful energy. It feels so serene. ☁️",
                "Your calmness is really soothing. What's bringing you peace?",
                "This tranquility is beautiful. Enjoy this moment of peace."
            ],
            love: [
                "That's really sweet — family love is special ❤️",
                "True bonds never fade. They'll be happy to hear from you.",
                "That's nice! It's a good feeling, isn't it? 😊",
                "Aww, pets bring so much comfort and joy! 🐾",
                "That's wonderful — you're lucky to have them.",
                "That's beautiful. Gratitude always feels warm.",
                "That's one of the best feelings there is. Hold onto it. ❤️"
            ],
            surprised: [
                "Oh? Tell me! What happened? 😄",
                "Wow, really? That's unexpected!",
                "That's amazing! You totally deserve it! 🎉",
                "That must've brought back memories!",
                "That's so nice! Someone really thought of you.",
                "Life has nice surprises sometimes 😌",
                "It's real! Enjoy the moment while it lasts. 🌟"
            ],
            disgust: [
                "That's okay, not everything has to be your thing.",
                "Haha, maybe try something you love instead! 🍕",
                "Same here. Honesty makes life easier.",
                "It's okay to stay away from negativity.",
                "Yikes, that sounds unpleasant! 😅",
                "Take a moment to step away and breathe.",
                "I get it, some days just don't go our way."
            ],
            neutral: [
                "Thanks for sharing that with me. What's on your mind? 💭",
                "I understand. Is there anything specific you'd like to discuss?",
                "Got it. How are you feeling about this situation?",
                "I'm here to listen. What would you like to explore?",
                "That's interesting. Tell me more about your perspective.",
                "I appreciate you sharing. What are your thoughts on this?",
                "Understood. What would you like to focus on right now?"
            ]
        };
        logger.info('🚀 AI Service using REAL APIs with Pre-built Emotional Responses');
        this.validateApiKeys();
    }
    validateApiKeys() {
        if (!process.env.ELEVENLABS_API_KEY) {
            logger.error('❌ ElevenLabs API key is missing');
        }
        else {
            logger.info('✅ ElevenLabs API key is configured');
        }
        if (!process.env.HUGGINGFACE_TOKEN) {
            logger.warn('⚠️ HuggingFace token is missing');
        }
        else {
            logger.info('✅ HuggingFace token is configured');
        }
        if (!process.env.OPENAI_API_KEY) {
            logger.warn('⚠️ OpenAI API key is missing');
        }
        else {
            logger.info('✅ OpenAI API key is configured');
        }
    }
    async processUserInput(input, emotionContext, userId, voiceId) {
        console.log('🎯 AIService processing:', input);
        console.log('🔴 Emotion context:', emotionContext.type);
        try {
            const detectedEmotion = this.detectEmotionFromInput(input);
            console.log('🎭 Detected emotion from input:', detectedEmotion);
            let chatResponse;
            if (this.shouldUsePrebuiltResponse(input, detectedEmotion)) {
                chatResponse = this.getPrebuiltResponse(detectedEmotion);
                console.log('🤖 Using pre-built response for emotion:', detectedEmotion);
            }
            else {
                console.log('🤖 Using OpenAI for complex query');
                chatResponse = await this.getOpenAIResponse(input, emotionContext, userId);
            }
            console.log('✅ Final AI Response:', chatResponse);
            const emotion = await this.classifyEmotion(chatResponse);
            const audioUrl = await this.generateSpeech(chatResponse, emotion, voiceId);
            return {
                text: chatResponse,
                emotion,
                audioUrl,
                timestamp: new Date(),
                persona: 'friendly'
            };
        }
        catch (openAiError) {
            console.warn('⚠️ AI processing failed, using emotional fallback...', openAiError);
            return this.getEmotionalFallback(input, emotionContext);
        }
    }
    shouldUsePrebuiltResponse(input, detectedEmotion) {
        const lowerInput = input.toLowerCase();
        const emotionalPatterns = [
            /\b(i'm|i am|feeling|feel)\s+(happy|sad|angry|mad|frustrated|calm|peaceful|scared|afraid|anxious|nervous|worried|good|great|excited|love|like|disgust|hate)\b/i,
            /\b(so|very|really)\s+(happy|sad|angry|mad|frustrated|calm|scared|afraid|anxious|nervous|good|great)\b/i,
            /\b(happiness|sadness|anger|frustration|calmness|fear|anxiety|love|affection|surprise|disgust)\b/i,
            /\b(got|got selected|met|have an exam|failed|miss|don't like|hate|can't believe|guess what)\b/i
        ];
        return emotionalPatterns.some(pattern => pattern.test(lowerInput)) && detectedEmotion !== 'neutral';
    }
    detectEmotionFromInput(input) {
        const lowerInput = input.toLowerCase();
        if (/(\b(i'm|i am|feeling|feel)\s+)?(so|very|really)?\s*(happy|joyful|excited|great|wonderful|amazing|good|cheerful)\b|\b(congratulations|well done|good marks|met friends|did well)\b/i.test(lowerInput)) {
            return 'happy';
        }
        if (/(\b(i'm|i am|feeling|feel)\s+)?(so|very|really)?\s*(sad|depressed|unhappy|down|upset|low|lonely)\b|\b(failed|miss|not feeling good|nothing feels right|don't feel motivated)\b/i.test(lowerInput)) {
            return 'sad';
        }
        if (/(\b(i'm|i am|feeling|feel)\s+)?(so|very|really)?\s*(angry|mad|frustrated|annoyed|pissed|irritate|hate)\b|\b(fight|annoy|everything annoys|losing patience)\b/i.test(lowerInput)) {
            return 'angry';
        }
        if (/(\b(i'm|i am|feeling|feel)\s+)?(so|very|really)?\s*(scared|afraid|fearful|anxious|nervous|worried)\b|\b(exam tomorrow|what if i fail|can't sleep|afraid to speak)\b/i.test(lowerInput)) {
            return 'fearful';
        }
        if (/(\b(i'm|i am|feeling|feel)\s+)?(so|very|really)?\s*(calm|peaceful|relaxed|chill|fine|good morning)\b|\b(hey|hello|how are you|just relaxing)\b/i.test(lowerInput)) {
            return 'calm';
        }
        if (/(\b(love|like|care|thankful|miss)\s+(my parents|my friend|someone|my pet|my family))\b|\b(feel loved|true bonds)\b/i.test(lowerInput)) {
            return 'love';
        }
        if (/(\b(guess what|can't believe|got selected|met my old teacher|got a gift|didn't expect|unbelievable)\b)/i.test(lowerInput)) {
            return 'surprised';
        }
        if (/(\b(don't like|hate|dislike|fake people|smells bad|uncomfortable)\b)/i.test(lowerInput)) {
            return 'disgust';
        }
        return 'neutral';
    }
    getPrebuiltResponse(emotion) {
        const responses = this.emotionalResponses[emotion] || this.emotionalResponses.neutral;
        const randomIndex = Math.floor(Math.random() * responses.length);
        return responses[randomIndex];
    }
    async getOpenAIResponse(input, emotion, userId) {
        console.log('🔗 Calling OpenAI API...');
        if (!process.env.OPENAI_API_KEY) {
            throw new Error('OpenAI API key not configured');
        }
        const userContext = userId ? this.conversationContext.get(userId) || [] : [];
        try {
            const response = await axios.post('https://api.openai.com/v1/chat/completions', {
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'system',
                        content: `You are Swar, a friendly AI assistant. Respond naturally and conversationally. Keep responses short (1-2 sentences). Be helpful and engaging. Current emotion: ${emotion.type}. Recent: ${userContext.slice(-3).join(' | ')}`
                    },
                    { role: 'user', content: input }
                ],
                max_tokens: 100,
                temperature: 0.8,
            }, {
                headers: {
                    Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                timeout: 15000
            });
            const aiResponse = response.data.choices?.[0]?.message?.content?.trim();
            if (!aiResponse) {
                throw new Error('OpenAI returned empty response');
            }
            if (userId) {
                this.conversationContext.set(userId, [...userContext.slice(-5), input, aiResponse]);
            }
            return aiResponse;
        }
        catch (error) {
            console.error('❌ OpenAI API error:', error.response?.data || error.message);
            throw error;
        }
    }
    getEmotionalFallback(input, emotion) {
        console.log('🔄 Using emotional fallback for:', input);
        const detectedEmotion = this.detectEmotionFromInput(input);
        const responseText = this.getPrebuiltResponse(detectedEmotion);
        return {
            text: responseText,
            emotion: { ...emotion, type: detectedEmotion },
            audioUrl: '',
            timestamp: new Date(),
            persona: 'friendly'
        };
    }
    async classifyEmotion(text) {
        if (!process.env.HUGGINGFACE_TOKEN) {
            logger.warn('HUGGINGFACE_TOKEN missing, using local fallback for emotion');
            return this.fallbackEmotionDetection(text);
        }
        try {
            const response = await axios.post('https://api-inference.huggingface.co/models/j-hartmann/emotion-english-distilroberta-base', { inputs: text }, {
                headers: {
                    Authorization: `Bearer ${process.env.HUGGINGFACE_TOKEN}`,
                    'Content-Type': 'application/json'
                },
                timeout: 10000
            });
            const emotions = response.data?.[0] || [];
            const primaryEmotion = emotions.reduce((prev, current) => prev.score > current.score ? prev : current, { label: 'neutral', score: 0.5 });
            return {
                type: this.mapEmotionLabel(primaryEmotion.label),
                confidence: primaryEmotion.score,
                intensity: primaryEmotion.score,
                triggers: this.extractTriggers(text)
            };
        }
        catch (error) {
            logger.warn('HuggingFace emotion classification failed, using local fallback');
            return this.fallbackEmotionDetection(text);
        }
    }
    async generateSpeech(text, emotion, voiceId) {
        if (!process.env.ELEVENLABS_API_KEY) {
            logger.error('ELEVENLABS_API_KEY missing. Skipping TTS.');
            return this.generateFallbackAudio(text, emotion);
        }
        const resolvedVoiceId = voiceId || process.env.ELEVENLABS_VOICE_ID;
        if (!resolvedVoiceId) {
            logger.error('No ElevenLabs voice ID provided. Set ELEVENLABS_VOICE_ID or pass voiceId.');
            return this.generateFallbackAudio(text, emotion);
        }
        try {
            const voiceSettings = this.getVoiceSettingsForEmotion(emotion);
            console.log('🔊 Generating speech with ElevenLabs...');
            const response = await axios.post(`https://api.elevenlabs.io/v1/text-to-speech/${resolvedVoiceId}`, {
                text,
                model_id: 'eleven_monolingual_v1',
                voice_settings: voiceSettings,
            }, {
                headers: {
                    'Xi-Api-Key': process.env.ELEVENLABS_API_KEY,
                    'Content-Type': 'application/json',
                    'Accept': 'audio/mpeg'
                },
                responseType: 'arraybuffer',
                timeout: 30000
            });
            const audioUrl = await this.saveAudioFile(response.data, emotion.type);
            console.log('✅ Speech generated successfully:', audioUrl);
            return audioUrl;
        }
        catch (error) {
            logger.error('TTS generation failed:', error?.response?.data || error?.message || error);
            if (error?.response?.status === 401) {
                logger.error('❌ ElevenLabs authentication failed. Using fallback audio.');
            }
            return this.generateFallbackAudio(text, emotion);
        }
    }
    mapEmotionLabel(label) {
        const mapping = {
            joy: 'happy',
            sadness: 'sad',
            anger: 'angry',
            fear: 'fearful',
            surprise: 'excited',
            disgust: 'angry',
            neutral: 'calm'
        };
        return mapping[label] || 'neutral';
    }
    getVoiceSettingsForEmotion(emotion) {
        const baseSettings = { stability: 0.5, similarity_boost: 0.8 };
        const emotionSettings = {
            happy: { stability: 0.3, similarity_boost: 0.9 },
            sad: { stability: 0.7, similarity_boost: 0.6 },
            angry: { stability: 0.2, similarity_boost: 0.7 },
            calm: { stability: 0.8, similarity_boost: 0.9 },
            fearful: { stability: 0.6, similarity_boost: 0.8 },
            neutral: { stability: 0.5, similarity_boost: 0.8 },
            excited: { stability: 0.4, similarity_boost: 0.85 },
        };
        return { ...baseSettings, ...emotionSettings[emotion.type] };
    }
    extractTriggers(text) {
        const triggers = [];
        const words = text.toLowerCase().split(/\s+/);
        const emotionKeywords = {
            happy: ['happy', 'excited', 'great', 'wonderful', 'amazing', 'love'],
            sad: ['sad', 'depressed', 'lonely', 'miss', 'hurt', 'cry'],
            angry: ['angry', 'mad', 'hate', 'frustrated', 'annoying', 'upset'],
            fearful: ['scared', 'afraid', 'worried', 'anxious', 'nervous']
        };
        Object.entries(emotionKeywords).forEach(([emotion, keywords]) => {
            if (keywords.some(keyword => words.includes(keyword))) {
                triggers.push(emotion);
            }
        });
        return triggers;
    }
    fallbackEmotionDetection(text) {
        const lowerText = text.toLowerCase();
        if (/(\bhappy|\bjoy|\bexcited|\bgreat|\bwonderful|\bamazing)/.test(lowerText)) {
            return { type: 'happy', confidence: 0.7, intensity: 0.6, triggers: ['happy'] };
        }
        if (/(\bsad|\bdepressed|\blonely|\bmiss|\bcry|\bhurt)/.test(lowerText)) {
            return { type: 'sad', confidence: 0.7, intensity: 0.6, triggers: ['sad'] };
        }
        if (/(\bangry|\bmad|\bhate|\bfrustrated|\bannoyed|\bupset)/.test(lowerText)) {
            return { type: 'angry', confidence: 0.7, intensity: 0.6, triggers: ['angry'] };
        }
        if (/(\bscared|\bafraid|\bworried|\banxious|\bnervous|\bfear)/.test(lowerText)) {
            return { type: 'fearful', confidence: 0.7, intensity: 0.6, triggers: ['fearful'] };
        }
        if (/(\bcalm|\bpeaceful|\brelaxed|\bchill|\bserene)/.test(lowerText)) {
            return { type: 'calm', confidence: 0.7, intensity: 0.6, triggers: ['calm'] };
        }
        return { type: 'neutral', confidence: 0.5, intensity: 0.3, triggers: [] };
    }
    async saveAudioFile(audioBuffer, emotion) {
        try {
            const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'audio');
            await fs.promises.mkdir(uploadsDir, { recursive: true });
            const filename = `audio_${Date.now()}_${emotion}.mp3`;
            const fullPath = path.join(uploadsDir, filename);
            await fs.promises.writeFile(fullPath, Buffer.from(audioBuffer));
            return `/uploads/audio/${filename}`;
        }
        catch (error) {
            logger.error('Failed to save audio file:', error);
            return '';
        }
    }
    generateFallbackAudio(_text, _emotion) {
        console.log('🔄 Using fallback audio system');
        return '';
    }
}
//# sourceMappingURL=AIService.js.map