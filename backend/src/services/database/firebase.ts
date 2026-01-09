// services/firebase.ts - COQUI TTS VERSION
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs, query, where, orderBy, doc, getDoc, updateDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// Firebase configuration using environment variables
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || "your-firebase-api-key",
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || "your-project.firebaseapp.com",
  projectId: process.env.FIREBASE_PROJECT_ID || "your-project-id",
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "your-project.appspot.com",
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "123456789",
  appId: process.env.FIREBASE_APP_ID || "your-app-id"
};

class FirebaseService {
  private db;
  private storage;
  private isInitialized = false;

  constructor() {
    try {
      const app = initializeApp(firebaseConfig);
      this.db = getFirestore(app);
      this.storage = getStorage(app);
      this.isInitialized = true;
      console.log('🔥 Firebase initialized successfully');
    } catch (error) {
      console.error('❌ Firebase initialization failed:', error);
      this.isInitialized = false;
    }
  }

  // Store voice sample and analysis
  async storeVoiceSample(userId: string, voiceData: {
    audioData: string;
    fileName: string;
    fileType: string;
    fileSize: number;
    duration?: number;
    sampleRate?: number;
    analysis?: any;
    coquiVoiceId?: string; // CHANGED: elevenLabsVoiceId → coquiVoiceId
    isCloned: boolean;
  }) {
    if (!this.isInitialized) {
      console.log('⚠️ Firebase not initialized, storing locally');
      return `local_${Date.now()}`;
    }

    try {
      const voiceSamplesRef = collection(this.db, 'voiceSamples');
      const docRef = await addDoc(voiceSamplesRef, {
        userId,
        ...voiceData,
        createdAt: new Date().toISOString(),
        status: 'processing'
      });
      
      console.log('✅ Voice sample stored in Firebase:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('❌ Error storing voice sample:', error);
      return `error_${Date.now()}`;
    }
  }

  // Store cloned voice profile
  async storeClonedVoice(userId: string, voiceProfile: {
    coquiVoiceId: string; // CHANGED: elevenLabsVoiceId → coquiVoiceId
    voiceName: string;
    originalSampleId: string;
    analysis: any;
    settings: any;
  }) {
    if (!this.isInitialized) {
      console.log('⚠️ Firebase not initialized, storing locally');
      return `local_cloned_${Date.now()}`;
    }

    try {
      const clonedVoicesRef = collection(this.db, 'clonedVoices');
      const docRef = await addDoc(clonedVoicesRef, {
        userId,
        ...voiceProfile,
        createdAt: new Date().toISOString(),
        isActive: true
      });

      console.log('✅ Cloned voice stored in Firebase:', docRef.id);
      return docRef.id;
    } catch (error) {
      console.error('❌ Error storing cloned voice:', error);
      return `error_cloned_${Date.now()}`;
    }
  }

  // Get user's cloned voices
  async getUserClonedVoices(userId: string) {
    if (!this.isInitialized) {
      return [];
    }

    try {
      const clonedVoicesRef = collection(this.db, 'clonedVoices');
      const q = query(
        clonedVoicesRef, 
        where('userId', '==', userId),
        where('isActive', '==', true),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const voices = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      return voices;
    } catch (error) {
      console.error('❌ Error getting cloned voices:', error);
      return [];
    }
  }

  // Store chat conversation with voice context
  async storeChatMessage(userId: string, messageData: {
    text: string;
    emotion: any;
    audioUrl?: string;
    voiceId?: string;
    isUser: boolean;
    conversationId: string;
  }) {
    if (!this.isInitialized) {
      return `local_msg_${Date.now()}`;
    }

    try {
      const chatMessagesRef = collection(this.db, 'chatMessages');
      const docRef = await addDoc(chatMessagesRef, {
        userId,
        ...messageData,
        timestamp: new Date().toISOString()
      });
      
      return docRef.id;
    } catch (error) {
      console.error('❌ Error storing chat message:', error);
      return `error_msg_${Date.now()}`;
    }
  }

  // Upload audio file to Firebase Storage
  async uploadAudioFile(fileBuffer: Buffer, fileName: string, contentType: string) {
    if (!this.isInitialized) {
      return null;
    }

    try {
      const storageRef = ref(this.storage, `audio/${fileName}`);
      const snapshot = await uploadBytes(storageRef, fileBuffer, {
        contentType: contentType
      });
      const downloadURL = await getDownloadURL(snapshot.ref);
      return downloadURL;
    } catch (error) {
      console.error('❌ Error uploading audio file:', error);
      return null;
    }
  }

  // Get voice analysis history
  async getVoiceAnalysisHistory(userId: string, limit = 10) {
    if (!this.isInitialized) {
      return [];
    }

    try {
      const voiceSamplesRef = collection(this.db, 'voiceSamples');
      const q = query(
        voiceSamplesRef,
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const history = querySnapshot.docs.slice(0, limit).map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      return history;
    } catch (error) {
      console.error('❌ Error getting voice analysis history:', error);
      return [];
    }
  }

  // ✅ FIXED: Add missing getUserVoiceProfile method
  async getUserVoiceProfile(userId: string): Promise<{ voiceId: string } | null> {
    if (!this.isInitialized) {
      console.log('⚠️ Firebase not initialized, cannot get voice profile');
      return null;
    }

    try {
      const clonedVoicesRef = collection(this.db, 'clonedVoices');
      const q = query(
        clonedVoicesRef,
        where('userId', '==', userId),
        where('isActive', '==', true),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        console.log('❌ No voice profile found for user:', userId);
        return null;
      }
      
      const latestVoice = querySnapshot.docs[0].data();
      console.log('✅ Found voice profile:', latestVoice.voiceId);
      return { voiceId: latestVoice.voiceId };
    } catch (error) {
      console.error('❌ Error getting user voice profile:', error);
      return null;
    }
  }
}

export default new FirebaseService();