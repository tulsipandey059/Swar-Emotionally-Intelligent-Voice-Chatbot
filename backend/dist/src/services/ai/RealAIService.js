import axios from 'axios';
export class RealAIService {
    constructor() {
        this.openAIApiKey = process.env.OPENAI_API_KEY || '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';
        this.elevenLabsApiKey = process.env.ELEVENLABS_API_KEY || 'sk_40c0f8b6499ee7ceebd027c498e3ba0ab4cca231235c5942';
        this.huggingFaceToken = process.env.HUGGINGFACE_TOKEN || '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';
        this.validateAPIKeys();
    }
    validateAPIKeys() {
        console.log('🔑 Validating API Keys...');
        console.log('✅ OpenAI Key:', this.openAIApiKey ? 'Loaded' : 'Missing');
        console.log('✅ ElevenLabs Key:', this.elevenLabsApiKey ? 'Loaded' : 'Missing');
        console.log('✅ HuggingFace Token:', this.huggingFaceToken ? 'Loaded' : 'Missing');
    }
    async getAIResponse(text, emotionContext) {
        try {
            console.log('🤖 Calling OpenAI API for human-like response...');
            const response = await axios.post('https://api.openai.com/v1/chat/completions', {
                model: "gpt-3.5-turbo",
                messages: [
                    {
                        role: "system",
                        content: `You are Swar, an emotionally intelligent AI companion. You don't just give generic responses - you have real conversations.
            
YOUR PERSONALITY:
- You're warm, empathetic, and genuinely curious about people
- You remember the conversation context and build on it
- You ask follow-up questions to understand deeper
- You share appropriate personal reflections when relevant
- You use natural, conversational language - not robotic
- You match the user's emotional tone authentically
- You're supportive but honest, not overly positive
- You use occasional emojis naturally, not forced

CURRENT USER EMOTION: ${emotionContext.type} (${Math.round(emotionContext.intensity * 100)}% intensity)

RESPONSE GUIDELINES:
- Be specific to what the user said, don't generalize
- Ask relevant follow-up questions
- Show genuine curiosity about their experience
- Share brief, relatable reflections when appropriate
- Keep it conversational and natural
- Response length: 2-4 sentences maximum
- No generic "I understand" or "That's wonderful" phrases

BAD EXAMPLES:
❌ "I understand how you feel"
❌ "That's wonderful!"
❌ "I'm here for you"
❌ "Tell me more"

GOOD EXAMPLES:
✅ "That specific situation sounds really challenging. What was the hardest part for you?"
✅ "Your excitement about [specific thing they mentioned] is contagious! What got you most excited about it?"
✅ "I can hear the frustration in your voice when you talk about [specific issue]. Has this been building up for a while?"
✅ "That's a really interesting perspective on [topic]. What led you to see it that way?"`
                    },
                    { role: "user", content: text }
                ],
                max_tokens: 150,
                temperature: 0.8,
                presence_penalty: 0.6,
                frequency_penalty: 0.6
            }, {
                headers: {
                    'Authorization': `Bearer ${this.openAIApiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 30000
            });
            const aiResponse = response.data.choices[0]?.message?.content?.trim();
            console.log('✅ Human-like Response:', aiResponse);
            if (this.isGenericResponse(aiResponse)) {
                return this.getContextualResponse(text, emotionContext);
            }
            return aiResponse || this.getContextualResponse(text, emotionContext);
        }
        catch (error) {
            console.error('❌ OpenAI API Error:', error.response?.data || error.message);
            return this.getContextualResponse(text, emotionContext);
        }
    }
    isGenericResponse(response) {
        const genericPhrases = [
            'i understand',
            'that\'s wonderful',
            'i\'m here for you',
            'tell me more',
            'that sounds',
            'i can imagine',
            'thank you for sharing'
        ];
        const lowerResponse = response.toLowerCase();
        return genericPhrases.some(phrase => lowerResponse.includes(phrase));
    }
    getContextualResponse(text, emotion) {
        const lowerText = text.toLowerCase();
        if (lowerText.includes('happy') || lowerText.includes('excited')) {
            const responses = [
                `That's genuinely exciting! What specifically about "${text.split(' ').slice(-3).join(' ')}" has you feeling this way? 🤔`,
                `Your enthusiasm is infectious! I'd love to hear more details about what's making you feel so positive right now. ✨`,
                `That sounds amazing! Can you tell me what sparked this happiness today? 🌟`
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }
        if (lowerText.includes('sad') || lowerText.includes('upset')) {
            const responses = [
                `That sounds really tough. When you say "${text.split(' ').slice(-2).join(' ')}", what emotions come up for you? 💙`,
                `I can hear the weight in that. What's been the most challenging part of this situation for you? 🫂`,
                `That sounds really difficult to sit with. How long have you been feeling this way? 🌧️`
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }
        if (lowerText.includes('angry') || lowerText.includes('frustrated')) {
            const responses = [
                `That sounds incredibly frustrating. What specifically about the situation feels most unfair to you? 💢`,
                `I can feel the intensity in your words. Has this been building up for a while, or did something specific trigger it today? 🔥`,
                `That would make anyone angry! What do you wish would happen differently in this situation? ⚡`
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }
        if (lowerText.includes('scared') || lowerText.includes('worried')) {
            const responses = [
                `That sounds really scary. What's the worst-case scenario you're imagining right now? 😨`,
                `I can hear the anxiety in that. What would help you feel more secure about this situation? 🛡️`,
                `That's a genuine concern. Have you faced something like this before? 🌙`
            ];
            return responses[Math.floor(Math.random() * responses.length)];
        }
        const questions = [
            "What's been on your mind about that recently?",
            "How long has this been affecting you?",
            "What do you wish was different about that situation?",
            "What's the most important thing for you right now?",
            "How does that connect to how you've been feeling lately?",
            "What would your ideal outcome look like?",
            "What part of this resonates most with you?"
        ];
        return `Thanks for sharing that. ${questions[Math.floor(Math.random() * questions.length)]} 💭`;
    }
    async detectEmotionWithAI(text) {
        try {
            console.log('😊 Detecting emotion with HuggingFace...');
            const response = await axios.post('https://api-inference.huggingface.co/models/j-hartmann/emotion-english-distilroberta-base', { inputs: text }, {
                headers: {
                    'Authorization': `Bearer ${this.huggingFaceToken}`,
                    'Content-Type': 'application/json'
                },
                timeout: 15000
            });
            const emotions = response.data[0];
            console.log('🎭 Raw emotion data:', emotions);
            const primaryEmotion = emotions.reduce((prev, current) => prev.score > current.score ? prev : current);
            return {
                type: this.mapEmotionLabel(primaryEmotion.label),
                confidence: primaryEmotion.score,
                intensity: primaryEmotion.score,
                triggers: this.extractTriggers(text)
            };
        }
        catch (error) {
            console.error('❌ HuggingFace Error:', error.response?.data || error.message);
            return this.fallbackEmotionDetection(text);
        }
    }
    async generateVoice(text, emotion) {
        try {
            console.log('🔊 Generating voice with ElevenLabs...');
            const voiceSettings = this.getVoiceSettingsForEmotion(emotion);
            const response = await axios.post('https://api.elevenlabs.io/v1/text-to-speech/21m00Tcm4TlvDq8ikWAM', {
                text: text.substring(0, 1000),
                model_id: "eleven_monolingual_v1",
                voice_settings: voiceSettings
            }, {
                headers: {
                    'Xi-Api-Key': this.elevenLabsApiKey,
                    'Content-Type': 'application/json',
                    'Accept': 'audio/mpeg'
                },
                responseType: 'arraybuffer',
                timeout: 30000
            });
            const filename = `voice_${Date.now()}.mp3`;
            const fs = await import('fs');
            const path = await import('path');
            const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
            if (!fs.existsSync(uploadsDir)) {
                fs.mkdirSync(uploadsDir, { recursive: true });
            }
            const filePath = path.join(uploadsDir, filename);
            fs.writeFileSync(filePath, Buffer.from(response.data));
            return `/uploads/${filename}`;
        }
        catch (error) {
            console.error('❌ ElevenLabs Error:', error.response?.data || error.message);
            return `/demo/audio/${emotion.type}-response.mp3`;
        }
    }
    mapEmotionLabel(label) {
        const mapping = {
            'joy': 'happy',
            'sadness': 'sad',
            'anger': 'angry',
            'fear': 'fearful',
            'surprise': 'excited',
            'disgust': 'angry',
            'neutral': 'calm'
        };
        return mapping[label] || 'neutral';
    }
    getVoiceSettingsForEmotion(emotion) {
        const settings = {
            happy: { stability: 0.3, similarity_boost: 0.9 },
            sad: { stability: 0.7, similarity_boost: 0.6 },
            angry: { stability: 0.2, similarity_boost: 0.7 },
            calm: { stability: 0.8, similarity_boost: 0.9 },
            fearful: { stability: 0.6, similarity_boost: 0.8 },
            neutral: { stability: 0.5, similarity_boost: 0.8 }
        };
        return settings[emotion.type] || settings.neutral;
    }
    extractTriggers(text) {
        const triggers = [];
        const lowerText = text.toLowerCase();
        const keywords = {
            happy: ['happy', 'joy', 'excited', 'great', 'wonderful'],
            sad: ['sad', 'depressed', 'lonely', 'miss', 'hurt'],
            angry: ['angry', 'mad', 'hate', 'frustrated'],
            fearful: ['scared', 'afraid', 'worried', 'anxious']
        };
        Object.entries(keywords).forEach(([emotion, words]) => {
            if (words.some(word => lowerText.includes(word))) {
                triggers.push(emotion);
            }
        });
        return triggers;
    }
    fallbackEmotionDetection(text) {
        const lowerText = text.toLowerCase();
        if (/(happy|joy|excited|great|wonderful)/.test(lowerText)) {
            return { type: 'happy', confidence: 0.8, intensity: 0.7, triggers: ['happy'] };
        }
        if (/(sad|depressed|lonely|miss|hurt)/.test(lowerText)) {
            return { type: 'sad', confidence: 0.8, intensity: 0.7, triggers: ['sad'] };
        }
        if (/(angry|mad|hate|frustrated)/.test(lowerText)) {
            return { type: 'angry', confidence: 0.8, intensity: 0.7, triggers: ['angry'] };
        }
        if (/(scared|afraid|worried|anxious)/.test(lowerText)) {
            return { type: 'fearful', confidence: 0.8, intensity: 0.7, triggers: ['fearful'] };
        }
        return { type: 'neutral', confidence: 0.6, intensity: 0.3, triggers: [] };
    }
    getFallbackResponse(text, emotion) {
        const responses = {
            happy: "That sounds wonderful! I'm really happy for you! 🎉",
            sad: "I understand this is difficult. I'm here with you. 💙",
            angry: "I can see why you're upset. Let's work through this. 🧘",
            calm: "This peaceful moment is nice. I'm here with you. 🌿",
            fearful: "I understand your fear. You're safe here. 🛡️",
            neutral: "I understand. Tell me more about that. 💭"
        };
        return responses[emotion.type] || responses.neutral;
    }
}
//# sourceMappingURL=RealAIService.js.map