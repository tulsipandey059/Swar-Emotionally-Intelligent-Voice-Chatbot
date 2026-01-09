import { EmotionData } from '../../../../shared/types';
export declare class RealAIService {
    private openAIApiKey;
    private elevenLabsApiKey;
    private huggingFaceToken;
    constructor();
    private validateAPIKeys;
    getAIResponse(text: string, emotionContext: EmotionData): Promise<string>;
    private isGenericResponse;
    private getContextualResponse;
    detectEmotionWithAI(text: string): Promise<EmotionData>;
    generateVoice(text: string, emotion: EmotionData): Promise<string>;
    private mapEmotionLabel;
    private getVoiceSettingsForEmotion;
    private extractTriggers;
    private fallbackEmotionDetection;
    private getFallbackResponse;
}
//# sourceMappingURL=RealAIService.d.ts.map