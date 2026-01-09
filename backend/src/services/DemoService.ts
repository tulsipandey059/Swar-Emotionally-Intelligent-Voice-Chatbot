// services/DemoService.ts - UPDATED VERSION
import type { EmotionData, AIResponse, EmotionType } from '../../../shared/types';

export class DemoService {
  private conversationContext: Map<string, string[]> = new Map();

  getDemoResponse(input: string, emotionContext: EmotionData, userId?: string): AIResponse {
    const text = this.generateIntelligentResponse(input, emotionContext.type, userId);
    const emotion: EmotionData = {
      type: emotionContext.type || 'neutral',
      confidence: 0.9,
      intensity: Math.max(0.4, emotionContext.intensity || 0.5),
      triggers: emotionContext.triggers || []
    };
    return {
      text,
      emotion,
      audioUrl: this.getDemoAudioUrl(emotion.type),
      timestamp: new Date(),
      persona: 'friendly'
    };
  }

  getDemoAudioUrl(emotion: EmotionType): string {
    return `/demo/audio/${emotion || 'neutral'}.mp3`;
  }

  private generateIntelligentResponse(input: string, emotion: EmotionType, userId?: string): string {
    const lowerInput = input.toLowerCase().trim();
    
    // Get conversation history for context
    const userHistory = userId ? this.conversationContext.get(userId) || [] : [];
    
    // Update conversation context
    if (userId) {
      this.conversationContext.set(userId, [...userHistory.slice(-5), input]);
    }

    console.log('🤖 DEMO MODE: Generating intelligent response for:', input);

    // **INTELLIGENT RESPONSE GENERATION**

    // 1. Greetings
    if (this.isGreeting(lowerInput)) {
      return this.getGreetingResponse();
    }

    // 2. Questions about AI
    if (this.isAboutAI(lowerInput)) {
      return this.getAboutAIResponse(lowerInput);
    }

    // 3. Help requests
    if (this.isHelpRequest(lowerInput)) {
      return "Sure, I'd be happy to help! What do you need assistance with?";
    }

    // 4. Emotional states
    if (this.isEmotionalStatement(lowerInput)) {
      return this.getEmotionalResponse(lowerInput, emotion, userHistory);
    }

    // 5. Questions
    if (this.isQuestion(lowerInput)) {
      return this.getQuestionResponse(lowerInput, userHistory);
    }

    // 6. Follow-up to previous messages
    if (userHistory.length > 0 && this.isFollowUp(lowerInput, userHistory)) {
      return this.getFollowUpResponse(lowerInput, userHistory);
    }

    // 7. Statements
    if (this.isStatement(lowerInput)) {
      return this.getStatementResponse(lowerInput, userHistory);
    }

    // 8. Default intelligent response
    return this.getDefaultResponse(lowerInput, emotion);
  }

  // **INTELLIGENT DETECTION METHODS**

  private isGreeting(message: string): boolean {
    const greetings = [
      'hello', 'hi', 'hey', 'good morning', 'good afternoon', 
      'good evening', 'howdy', 'sup', 'yo'
    ];
    return greetings.some(greet => message.includes(greet));
  }

  private getGreetingResponse(): string {
    const responses = [
      "Hi there! How can I help you today?",
      "Hello! What's on your mind?",
      "Hey! Nice to chat with you. What would you like to talk about?",
      "Hi! How's your day going?",
      "Hello there! What brings you here today?"
    ];
    return this.randomChoice(responses);
  }

  private isAboutAI(message: string): boolean {
    const aiKeywords = [
      'what are you', 'who are you', 'your name', 'are you', 
      'you doing', 'you up to', 'can you', 'what can you'
    ];
    return aiKeywords.some(keyword => message.includes(keyword));
  }

  private getAboutAIResponse(message: string): string {
    if (message.includes('what are you doing') || message.includes('you doing')) {
      return "Just chatting with you! What would you like to talk about?";
    }
    if (message.includes('who are you') || message.includes('your name')) {
      return "I'm Swar, your AI assistant. I'm here to chat and help with whatever's on your mind!";
    }
    if (message.includes('what can you do') || message.includes('can you help')) {
      return "I can chat with you, help process emotions, provide support, or just keep you company. What would you like to do?";
    }
    return "I'm an AI assistant here to chat with you. What would you like to talk about?";
  }

  private isHelpRequest(message: string): boolean {
    const helpWords = ['help', 'assist', 'support', 'need help', 'can you help', 'help me'];
    return helpWords.some(help => message.includes(help));
  }

  private isEmotionalStatement(message: string): boolean {
    const emotionalWords = [
      'sad', 'happy', 'angry', 'excited', 'nervous', 'anxious', 
      'frustrated', 'upset', 'depressed', 'joy', 'mad', 'scared',
      'terrible', 'awesome', 'amazing', 'horrible', 'stressed'
    ];
    return emotionalWords.some(emotion => message.includes(emotion));
  }

  private getEmotionalResponse(message: string, emotion: EmotionType, history: string[]): string {
    // Check for specific emotional contexts
    if (message.includes('angry') || message.includes('mad') || message.includes('frustrated')) {
      const responses = [
        "That sounds frustrating. What's making you feel that way?",
        "I'd be upset too in that situation. Want to talk about what happened?",
        "Anger is a valid emotion. What triggered these feelings?",
        "That sounds really annoying. What's going on?"
      ];
      return this.randomChoice(responses);
    }

    if (message.includes('sad') || message.includes('upset') || message.includes('depressed')) {
      const responses = [
        "I'm sorry you're feeling down. Want to talk about what's bothering you?",
        "That sounds really tough. I'm here to listen if you want to share.",
        "Sadness can be heavy. What's on your mind?",
        "I'm here with you. It's okay to feel this way."
      ];
      return this.randomChoice(responses);
    }

    if (message.includes('happy') || message.includes('excited') || message.includes('joy')) {
      const responses = [
        "That's great to hear! What's making you feel happy?",
        "Awesome! Tell me more about what's got you excited!",
        "I'm happy for you! What's the good news?",
        "That's wonderful! Share the details?"
      ];
      return this.randomChoice(responses);
    }

    if (message.includes('nervous') || message.includes('anxious') || message.includes('scared')) {
      const responses = [
        "I understand feeling nervous. What's on your mind that's making you feel that way?",
        "Anxiety is tough. Want to talk through what's worrying you?",
        "It's okay to feel scared sometimes. What's causing these feelings?",
        "I'm here with you. What specifically is making you anxious?"
      ];
      return this.randomChoice(responses);
    }

    return `I can tell you're feeling ${emotion}. Want to talk about it?`;
  }

  private isQuestion(message: string): boolean {
    return message.includes('?') || 
           message.startsWith('what') || 
           message.startsWith('how') || 
           message.startsWith('why') || 
           message.startsWith('when') || 
           message.startsWith('where') || 
           message.startsWith('can you') ||
           message.startsWith('could you') ||
           message.startsWith('would you') ||
           message.startsWith('do you');
  }

  private getQuestionResponse(message: string, history: string[]): string {
    // Time-related questions
    if (message.includes('what') && message.includes('time')) {
      return `It's currently ${new Date().toLocaleTimeString()}. What else would you like to know?`;
    }
    
    // How are you questions
    if (message.includes('how are you')) {
      return "I'm doing well, thanks for asking! How about you?";
    }
    
    // Weather questions
    if (message.includes('weather')) {
      return "I don't have access to real-time weather data, but I'm great at listening! How's the weather where you are?";
    }
    
    // General knowledge questions
    if (message.includes('what is') || message.includes('what are')) {
      return "That's an interesting question! I'd love to hear your thoughts on it first.";
    }
    
    // Opinion questions
    if (message.includes('do you think') || message.includes('what do you think')) {
      return "I'm curious about your perspective first. What are your thoughts?";
    }
    
    // Default question response
    const responses = [
      "That's a good question. What are your thoughts on that?",
      "Interesting question! I'd love to know what you think about it.",
      "I appreciate you asking that. What's your take on it?",
      "That's something worth exploring. What are your ideas?"
    ];
    return this.randomChoice(responses);
  }

  private isFollowUp(message: string, history: string[]): boolean {
    if (history.length === 0) return false;
    
    const lastMessage = history[history.length - 1].toLowerCase();
    
    // Check for continuation words
    const continuationWords = ['and', 'also', 'then', 'next', 'after', 'more', 'another', 'else', 'but'];
    const startsWithContinuation = continuationWords.some(word => 
      message.startsWith(word + ' ') || message.startsWith('and ') || message.startsWith('but ')
    );
    
    // Check if it's a short message (likely continuing)
    const isShortMessage = message.split(' ').length < 4;
    
    return startsWithContinuation || isShortMessage;
  }

  private getFollowUpResponse(message: string, history: string[]): string {
    const responses = [
      "What happened next?",
      "How did that make you feel?",
      "What was that like?",
      "Tell me more about that.",
      "What else happened?",
      "How did things turn out?",
      "What did you do next?",
      "What was your reaction?",
      "How are you feeling about it now?",
      "What's been on your mind since then?"
    ];
    return this.randomChoice(responses);
  }

  private isStatement(message: string): boolean {
    return message.length > 3 && 
           !this.isQuestion(message) && 
           !this.isGreeting(message) && 
           !this.isAboutAI(message);
  }

  private getStatementResponse(message: string, history: string[]): string {
    const responses = [
      "I see. Tell me more about that.",
      "Interesting. What makes you say that?",
      "Got it. How do you feel about that?",
      "I understand. What's your perspective on this?",
      "That makes sense. Want to elaborate?",
      "Right. And how does that affect you?",
      "Okay. What's the story behind that?",
      "I hear you. What else should I know?"
    ];
    return this.randomChoice(responses);
  }

  private getDefaultResponse(message: string, emotion: EmotionType): string {
    const responses = [
      "I understand. Can you tell me more about that?",
      "Thanks for sharing. What would you like to discuss?",
      "I'm here to listen. What's on your mind?",
      "That's interesting. What would you like to explore?",
      "Got it. How can I help you with this?"
    ];
    return this.randomChoice(responses);
  }

  private randomChoice<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }
}