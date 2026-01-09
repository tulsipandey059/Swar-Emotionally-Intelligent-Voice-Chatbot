export type EmotionType = 'happy' | 'sad' | 'angry' | 'calm' | 'neutral' | 'excited' | 'fearful';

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
