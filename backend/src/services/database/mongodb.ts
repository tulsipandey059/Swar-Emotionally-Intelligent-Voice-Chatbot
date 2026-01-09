import { MongoClient, Db } from 'mongodb';

class MongoDBService {
  private client: MongoClient | null = null;
  private db: Db | null = null;
  private isConnected = false;

  constructor() {
    this.connect();
  }

  async connect() {
    try {
      const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/swar-ai';
      this.client = new MongoClient(uri);
      await this.client.connect();
      this.db = this.client.db('swar-ai');
      this.isConnected = true;
      console.log('✅ MongoDB connected successfully to:', uri);
    } catch (error) {
      console.error('❌ MongoDB connection failed:', error);
      this.isConnected = false;
    }
  }

  // Store detailed voice analysis
  async storeVoiceAnalysis(analysisData: {
    userId: string;
    sampleId: string;
    audioFeatures: any;
    emotionAnalysis: any;
    voiceCharacteristics: any;
    elevenLabsData?: any;
  }) {
    if (!this.isConnected) {
      console.log('⚠️ MongoDB not connected, storing locally');
      return `local_analysis_${Date.now()}`;
    }

    try {
      const collection = this.db!.collection('voiceAnalysis');
      const result = await collection.insertOne({
        ...analysisData,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      console.log('✅ Voice analysis stored in MongoDB:', result.insertedId);
      return result.insertedId;
    } catch (error) {
      console.error('❌ Error storing voice analysis:', error);
      return `error_analysis_${Date.now()}`;
    }
  }

  // Store conversation context for AI
  async storeConversationContext(contextData: {
    userId: string;
    sessionId: string;
    messages: any[];
    voiceContext: any;
    summary: string;
  }) {
    if (!this.isConnected) {
      return `local_context_${Date.now()}`;
    }

    try {
      const collection = this.db!.collection('conversationContexts');
      
      const result = await collection.updateOne(
        { userId: contextData.userId, sessionId: contextData.sessionId },
        { 
          $set: { 
            ...contextData,
            updatedAt: new Date()
          },
          $setOnInsert: {
            createdAt: new Date()
          }
        },
        { upsert: true }
      );
      
      return result.upsertedId || contextData.sessionId;
    } catch (error) {
      console.error('❌ Error storing conversation context:', error);
      return `error_context_${Date.now()}`;
    }
  }

  // Get user's conversation history
  async getConversationHistory(userId: string, limit = 50) {
    if (!this.isConnected) {
      return [];
    }

    try {
      const collection = this.db!.collection('conversationContexts');
      
      const history = await collection
        .find({ userId })
        .sort({ updatedAt: -1 })
        .limit(limit)
        .toArray();
      
      return history;
    } catch (error) {
      console.error('❌ Error getting conversation history:', error);
      return [];
    }
  }

  // Store TTS generation logs
  async storeTTSLog(logData: {
    userId: string;
    voiceId: string;
    text: string;
    emotion: string;
    audioUrl: string;
    duration: number;
    quality: number;
    isClonedVoice: boolean;
  }) {
    if (!this.isConnected) {
      return `local_tts_${Date.now()}`;
    }

    try {
      const collection = this.db!.collection('ttsLogs');
      
      const result = await collection.insertOne({
        ...logData,
        timestamp: new Date()
      });
      
      return result.insertedId;
    } catch (error) {
      console.error('❌ Error storing TTS log:', error);
      return `error_tts_${Date.now()}`;
    }
  }

  // Get voice usage statistics
  async getVoiceUsageStats(userId: string, voiceId: string) {
    if (!this.isConnected) {
      return [];
    }

    try {
      const collection = this.db!.collection('ttsLogs');
      
      const stats = await collection.aggregate([
        {
          $match: {
            userId,
            voiceId
          }
        },
        {
          $group: {
            _id: '$emotion',
            count: { $sum: 1 },
            totalDuration: { $sum: '$duration' },
            avgQuality: { $avg: '$quality' }
          }
        }
      ]).toArray();
      
      return stats;
    } catch (error) {
      console.error('❌ Error getting voice usage stats:', error);
      return [];
    }
  }

  async disconnect() {
    if (this.client) {
      await this.client.close();
      this.isConnected = false;
      console.log('🔌 MongoDB disconnected');
    }
  }
}

export default new MongoDBService();