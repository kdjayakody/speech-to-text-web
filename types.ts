export interface TranscriptionMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isFinal?: boolean;
}

export enum AppMode {
  LIVE = 'LIVE',
  UPLOAD = 'UPLOAD'
}

export interface AudioVisualizerProps {
  isRecording: boolean;
}
