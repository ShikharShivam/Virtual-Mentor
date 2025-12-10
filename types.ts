export enum Role {
  USER = 'user',
  MODEL = 'model',
  SYSTEM = 'system'
}

export interface Message {
  id: string;
  role: Role;
  text: string;
  timestamp: Date;
  isPdfNote?: boolean;
}

export interface AudioConfig {
  sampleRate: number;
  channels: number;
}

export enum LiveConnectionState {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  ERROR = 'ERROR'
}

export const EXAM_TOPICS = [
  "Reasoning",
  "Quantitative Aptitude",
  "English Language",
  "General Knowledge",
  "Computer Awareness",
  "Teaching Aptitude (B.Ed)"
];