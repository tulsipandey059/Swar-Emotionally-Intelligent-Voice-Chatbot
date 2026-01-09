type SavedMessage = {
    from: 'user' | 'swar';
    text: string;
    emotion: any;
    audioUrl?: string;
    timestamp: Date;
};
export declare class ChatService {
    saveMessage(_userId: string, _message: SavedMessage): Promise<boolean>;
}
export {};
//# sourceMappingURL=ChatService.d.ts.map