export interface User {
    uid: string;
    name: string;
    email: string;
    createdAt: Date;
    preferences: UserPreferences;
}
export interface UserPreferences {
    theme: 'dark' | 'light' | 'auto';
    notifications: boolean;
    autoPlayAudio: boolean;
    defaultPersona: PersonaType;
}
export type EmotionType = 'happy' | 'sad' | 'angry' | 'calm' | 'neutral' | 'excited' | 'fearful';
export type PersonaType = 'friendly' | 'calm' | 'supportive' | 'professional';
export interface EmotionData {
    type: EmotionType;
    confidence: number;
    intensity: number;
    triggers: string[];
}
export interface ChatMessage {
    id: string;
    from: 'user' | 'swar';
    text: string;
    emotion: EmotionData;
    audioUrl?: string;
    timestamp: Date;
    isPlaying?: boolean;
}
export interface VoiceSample {
    id: string;
    userId: string;
    label: string;
    audioUrl: string;
    voiceId?: string;
    createdAt: Date;
    isActive: boolean;
    duration: number;
}
export interface AIResponse {
    text: string;
    emotion: EmotionData;
    audioUrl: string;
    timestamp: Date;
    persona: PersonaType;
}
export interface MemoryNode {
    id: string;
    text: string;
    emotion: EmotionType;
    intensity: number;
    timestamp: Date;
    x: number;
    y: number;
    z: number;
}
export interface SocketEvents {
    'chat:message': (data: {
        text: string;
        messageId: string;
        emotionContext: EmotionData;
        voiceId?: string;
    }) => void;
    'voice:clone': (data: {
        audioData: string;
        label: string;
    }) => void;
    'chat:stream': (data: {
        token: string;
        messageId: string;
    }) => void;
    'chat:complete': (data: {
        messageId: string;
        text: string;
        emotion: EmotionData;
    }) => void;
    'emotion:update': (emotion: EmotionData) => void;
    'tts:start': (data: {
        messageId: string;
    }) => void;
    'tts:end': (data: {
        messageId: string;
        audioUrl: string;
    }) => void;
    'chat:typing': (data: {
        isTyping: boolean;
    }) => void;
    'chat:error': (data: {
        messageId: string;
        error: string;
    }) => void;
    'voice:cloned': (data: {
        voiceId: string;
        label: string;
    }) => void;
    'voice:error': (data: {
        error: string;
    }) => void;
}
//# sourceMappingURL=types.d.ts.map