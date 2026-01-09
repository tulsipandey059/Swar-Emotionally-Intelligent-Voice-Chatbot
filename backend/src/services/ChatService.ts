type SavedMessage = {
  from: 'user' | 'swar';
  text: string;
  emotion: any;
  audioUrl?: string;
  timestamp: Date;
};

export class ChatService {
  async saveMessage(_userId: string, _message: SavedMessage) {
    // TODO: persist to Mongo/Firestore. No-op in demo.
    return true;
  }
}
