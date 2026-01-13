
export enum Sender {
  USER = 'USER',
  AI = 'AI'
}

export interface Attachment {
  type: 'image' | 'audio';
  data: string; // Base64 string
  mimeType: string;
}

export interface Message {
  id: string;
  text: string;
  sender: Sender;
  timestamp: number;
  isError?: boolean;
  attachment?: Attachment;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  lastUpdated: number;
}

export interface ChatState {
  sessions: ChatSession[];
  activeSessionId: string | null;
  isLoading: boolean;
}
