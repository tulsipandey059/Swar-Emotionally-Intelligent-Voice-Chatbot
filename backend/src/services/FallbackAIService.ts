// src/services/FallbackAIService.ts
export class FallbackAIService {
  private conversationFlow: Map<string, string[]> = new Map();
  
  private emotionalResponses = {
    happy: {
      responses: [
        "That's awesome! Glad to hear that. 😊 What's making you so happy?",
        "Wow, congratulations! You must've worked really hard.",
        "That's great — enjoy your success, you earned it."
      ],
      color: 'from-green-500/20 to-emerald-500/20 border-green-500/30',
      emoji: '😄',
      followUps: [
        "What's making you feel so happy today?",
        "That's wonderful! Tell me more about it.",
        "I love seeing you happy! What's the reason?"
      ]
    },
    sad: {
      responses: [
        "Oh no, I'm sorry to hear that. What happened?",
        "That's okay. Sometimes we fail, but that's how we grow.",
        "I know. Take it easy today — you'll bounce back stronger. 💙"
      ],
      color: 'from-blue-500/20 to-indigo-500/20 border-blue-500/30',
      emoji: '😢',
      followUps: [
        "Want to talk about what's bothering you?",
        "I'm here for you. What's on your mind?",
        "It's okay to feel sad sometimes. What happened?"
      ]
    },
    angry: {
      responses: [
        "I can sense that. Want to tell me what made you angry?",
        "That's really frustrating. I'd be upset too.",
        "That's rough. Maybe talk to them calmly later when you've cooled down. 😔"
      ],
      color: 'from-red-500/20 to-orange-500/20 border-red-500/30',
      emoji: '😠',
      followUps: [
        "What made you feel so angry?",
        "That sounds frustrating. Want to share what happened?",
        "I understand you're upset. What's bothering you?"
      ]
    },
    fearful: {
      responses: [
        "It's okay to feel scared. What part worries you the most?",
        "That's a common fear — but you'll do fine once you start.",
        "Take a deep breath, smile, and remember you know your stuff. You've got this. 💪"
      ],
      color: 'from-yellow-500/20 to-amber-500/20 border-yellow-500/30',
      emoji: '😨',
      followUps: [
        "What's making you feel scared?",
        "It's normal to feel fear. What's worrying you?",
        "You're stronger than you think. What's the concern?"
      ]
    },
    neutral: {
      responses: [
        "That's good. Anything special going on or just a usual day?",
        "Sometimes normal days are the best ones.",
        "Exactly — peace in simplicity is underrated. 🙂"
      ],
      color: 'from-slate-500/20 to-gray-500/20 border-slate-500/30',
      emoji: '😐',
      followUps: [
        "How's your day going otherwise?",
        "Anything interesting happening lately?",
        "What have you been up to today?"
      ]
    },
    love: {
      responses: [
        "Aww, that's sweet! Who's the lucky person?",
        "Sounds like your heart's full. Have you told them?",
        "That's okay — when the time feels right, your heart will speak naturally. 💖"
      ],
      color: 'from-pink-500/20 to-rose-500/20 border-pink-500/30',
      emoji: '❤️',
      followUps: [
        "Tell me more about this special person!",
        "That's beautiful! How did you meet?",
        "Love is wonderful! How long have you felt this way?"
      ]
    },
    surprised: {
      responses: [
        "Wow, that's incredible! How do you feel?",
        "Haha, good surprises are the best!",
        "Sometimes life gives us the best gifts when we least expect them. 🎉"
      ],
      color: 'from-purple-500/20 to-violet-500/20 border-purple-500/30',
      emoji: '😲',
      followUps: [
        "What was the surprise?",
        "That's amazing! Tell me more about it!",
        "How did you react to the surprise?"
      ]
    },
    disgust: {
      responses: [
        "Oh yikes! What was wrong with it?",
        "That's gross! You should complain about it.",
        "Hopefully, they'll fix it soon — you deserve a proper meal. 😖"
      ],
      color: 'from-green-600/20 to-lime-500/20 border-green-600/30',
      emoji: '😖',
      followUps: [
        "What happened that made you feel disgusted?",
        "That sounds unpleasant. What was it?",
        "I'm sorry you had that experience. What was wrong?"
      ]
    },
    calm: {
      responses: [
        "That's wonderful. Peaceful days are rare! What's keeping you so relaxed?",
        "Nice! That's a great way to center yourself.",
        "Keep it up — your energy feels balanced and light. 🌿"
      ],
      color: 'from-cyan-500/20 to-blue-500/20 border-cyan-500/30',
      emoji: '😌',
      followUps: [
        "What's helping you feel so calm?",
        "That's lovely! How do you maintain this peace?",
        "Peaceful moments are precious. What's your secret?"
      ]
    }
  };

  // Specific conversation patterns for consistent responses
  private conversationPatterns = {
    // Happy patterns
    "I'm feeling happy today!": "That's awesome! Glad to hear that. 😊 What's making you so happy?",
    "I got good marks in my exams!": "Wow, congratulations! You must've worked really hard.",
    "Yeah, I did!": "That's great — enjoy your success, you earned it.",
    
    // Sad patterns  
    "I'm feeling sad today.": "Oh no, I'm sorry to hear that. What happened?",
    "I didn't score well in my exams.": "That's okay. Sometimes we fail, but that's how we grow.",
    "Yeah, but it still hurts.": "I know. Take it easy today — you'll bounce back stronger. 💙",
    
    // Angry patterns
    "I'm really angry right now.": "I can sense that. Want to tell me what made you angry?",
    "My project partner didn't do their part.": "That's really frustrating. I'd be upset too.",
    "Exactly, I had to finish it all alone.": "That's rough. Maybe talk to them calmly later when you've cooled down. 😔",
    
    // Surprised patterns
    "You won't believe it — I got selected!": "Wow, that's incredible! How do you feel?",
    "Totally didn't expect it.": "Sometimes life gives us the best gifts when we least expect them. 🎉",
    
    // Disgust patterns
    "Ugh, the food in the cafeteria was awful today.": "Oh yikes! What was wrong with it?",
    "It tasted so bad, I couldn't finish it.": "That's gross! You should complain about it.",
    
    // Calm patterns
    "I'm feeling calm today.": "That's wonderful. Peaceful days are rare! What's keeping you so relaxed?",
    "I spent some time meditating.": "Nice! That's a great way to center yourself.",
    
    // Fear patterns
    "I'm scared about my presentation.": "It's okay to feel scared. What part worries you the most?",
    "Speaking in front of people.": "That's a common fear — but you'll do fine once you start.",
    
    // Love patterns
    "I really love someone.": "Aww, that's sweet! Who's the lucky person?",
    "It's someone I can't stop thinking about.": "Sounds like your heart's full. Have you told them?",
    
    // Neutral patterns
    "I'm okay, just normal today.": "That's good. Anything special going on or just a usual day?",
    "Just a normal day.": "Sometimes normal days are the best ones."
  };

  detectEmotion(input: string): string {
    const lowerInput = input.toLowerCase().trim();
    
    // Exact match patterns first
    if (lowerInput.includes("happy") || lowerInput.includes("good marks") || lowerInput.includes("congrat")) {
      return 'happy';
    }
    if (lowerInput.includes("sad") || lowerInput.includes("didn't score") || lowerInput.includes("fail") || lowerInput.includes("hurt")) {
      return 'sad';
    }
    if (lowerInput.includes("angry") || lowerInput.includes("frustrated") || lowerInput.includes("annoyed") || lowerInput.includes("project partner")) {
      return 'angry';
    }
    if (lowerInput.includes("scared") || lowerInput.includes("nervous") || lowerInput.includes("presentation") || lowerInput.includes("afraid")) {
      return 'fearful';
    }
    if (lowerInput.includes("calm") || lowerInput.includes("peaceful") || lowerInput.includes("meditating") || lowerInput.includes("relaxed")) {
      return 'calm';
    }
    if (lowerInput.includes("love") || lowerInput.includes("someone") || lowerInput.includes("special person")) {
      return 'love';
    }
    if (lowerInput.includes("surprised") || lowerInput.includes("selected") || lowerInput.includes("didn't expect") || lowerInput.includes("believe")) {
      return 'surprised';
    }
    if (lowerInput.includes("disgust") || lowerInput.includes("awful") || lowerInput.includes("gross") || lowerInput.includes("tasted bad") || lowerInput.includes("cafeteria")) {
      return 'disgust';
    }
    
    return 'neutral';
  }

  getResponse(input: string, userId: string = 'default'): { text: string; emotion: any } {
    const lowerInput = input.toLowerCase().trim();
    
    // Check for exact conversation patterns first
    for (const [pattern, response] of Object.entries(this.conversationPatterns)) {
      if (lowerInput === pattern.toLowerCase()) {
        const emotion = this.detectEmotion(input);
        const emotionData = this.emotionalResponses[emotion];
        
        return {
          text: response,
          emotion: {
            type: emotion,
            confidence: 0.95,
            intensity: 0.9,
            triggers: this.extractTriggers(input),
            color: emotionData.color,
            emoji: emotionData.emoji
          }
        };
      }
    }
    
    // Check for similar patterns
    const emotion = this.detectEmotion(input);
    const emotionData = this.emotionalResponses[emotion];
    
    // Get user's conversation history
    const userHistory = this.conversationFlow.get(userId) || [];
    
    // If this is a follow-up to a question, provide appropriate response
    if (userHistory.length > 0) {
      const lastAIResponse = userHistory[userHistory.length - 1];
      
      // Happy follow-ups
      if (lastAIResponse.includes("What's making you so happy?")) {
        const response = "Wow, congratulations! You must've worked really hard.";
        userHistory.push(input, response);
        this.conversationFlow.set(userId, userHistory);
        
        return {
          text: response,
          emotion: {
            type: 'happy',
            confidence: 0.9,
            intensity: 0.8,
            triggers: ['achievement', 'success'],
            color: emotionData.color,
            emoji: emotionData.emoji
          }
        };
      }
      
      // Sad follow-ups
      if (lastAIResponse.includes("What happened?")) {
        const response = "That's okay. Sometimes we fail, but that's how we grow.";
        userHistory.push(input, response);
        this.conversationFlow.set(userId, userHistory);
        
        return {
          text: response,
          emotion: {
            type: 'sad',
            confidence: 0.9,
            intensity: 0.7,
            triggers: ['failure', 'disappointment'],
            color: emotionData.color,
            emoji: emotionData.emoji
          }
        };
      }
      
      // Angry follow-ups
      if (lastAIResponse.includes("what made you angry?")) {
        const response = "That's really frustrating. I'd be upset too.";
        userHistory.push(input, response);
        this.conversationFlow.set(userId, userHistory);
        
        return {
          text: response,
          emotion: {
            type: 'angry',
            confidence: 0.9,
            intensity: 0.8,
            triggers: ['injustice', 'laziness'],
            color: emotionData.color,
            emoji: emotionData.emoji
          }
        };
      }
    }
    
    // Default to first response for the emotion (consistent)
    const response = emotionData.responses[0];
    
    // Update conversation history
    userHistory.push(input, response);
    if (userHistory.length > 6) { // Keep last 3 exchanges
      userHistory.splice(0, 2);
    }
    this.conversationFlow.set(userId, userHistory);
    
    return {
      text: response,
      emotion: {
        type: emotion,
        confidence: 0.9,
        intensity: 0.8,
        triggers: this.extractTriggers(input),
        color: emotionData.color,
        emoji: emotionData.emoji
      }
    };
  }

  private extractTriggers(text: string): string[] {
    const triggers = [];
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
}