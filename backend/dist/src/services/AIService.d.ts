import type { EmotionData, AIResponse } from '../../../shared/types';
export declare class AIService {
    private conversationContext;
    private emotionalResponses;
    constructor();
    private validateApiKeys;
    processUserInput(input: string, emotionContext: EmotionData, userId?: string, voiceId?: string): Promise<AIResponse>;
    private shouldUsePrebuiltResponse;
    private detectEmotionFromInput;
    private getPrebuiltResponse;
    private getOpenAIResponse;
    private getEmotionalFallback;
    classifyEmotion(text: string): Promise<EmotionData>;
    generateSpeech(text: string, emotion: EmotionData, voiceId?: string): Promise<string>;
    private mapEmotionLabel;
    private getVoiceSettingsForEmotion;
    private extractTriggers;
    private fallbackEmotionDetection;
    private saveAudioFile;
    private generateFallbackAudio;
}
//# sourceMappingURL=AIService.d.ts.map