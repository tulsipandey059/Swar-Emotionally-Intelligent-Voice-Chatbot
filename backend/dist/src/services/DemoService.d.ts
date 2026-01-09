import type { EmotionData, AIResponse, EmotionType } from '../../../shared/types';
export declare class DemoService {
    private conversationContext;
    getDemoResponse(input: string, emotionContext: EmotionData, userId?: string): AIResponse;
    getDemoAudioUrl(emotion: EmotionType): string;
    private generateIntelligentResponse;
    private isGreeting;
    private getGreetingResponse;
    private isAboutAI;
    private getAboutAIResponse;
    private isHelpRequest;
    private isEmotionalStatement;
    private getEmotionalResponse;
    private isQuestion;
    private getQuestionResponse;
    private isFollowUp;
    private getFollowUpResponse;
    private isStatement;
    private getStatementResponse;
    private getDefaultResponse;
    private randomChoice;
}
//# sourceMappingURL=DemoService.d.ts.map