/**
 * @nexus/voice — Shared Voice Types
 * Central type definitions consumed by all voice sub-services.
 */

// ─── Audio ───────────────────────────────────────────────────────────────────

export type AudioEncoding = 'pcm16' | 'wav' | 'mp3' | 'ogg' | 'opus';

export interface AudioChunk {
  /** Raw PCM / encoded audio data */
  data: Buffer;
  /** Encoding format of `data` */
  encoding: AudioEncoding;
  /** Sample rate in Hz (e.g. 16000) */
  sampleRate: number;
  /** Number of audio channels (1 = mono, 2 = stereo) */
  channels: number;
  /** Timestamp in milliseconds since stream start */
  timestamp: number;
}

export interface AudioFormat {
  encoding: AudioEncoding;
  sampleRate: number;
  channels: number;
  /** Bits per sample (PCM only) */
  bitDepth?: 8 | 16 | 24 | 32;
}

// ─── Recognition (STT) ───────────────────────────────────────────────────────

export interface TranscriptResult {
  /** Transcribed text */
  text: string;
  /** Confidence score [0, 1] */
  confidence: number;
  /** Whether this is a final result or an intermediate hypothesis */
  isFinal: boolean;
  /** Word-level timestamps if available */
  words?: Array<{ word: string; startMs: number; endMs: number; confidence: number }>;
}

export type RecognitionProvider = 'whisper' | 'vosk' | 'google' | 'azure' | 'mock';

export interface RecognitionConfig {
  provider: RecognitionProvider;
  language?: string;
  sampleRate?: number;
  /** Path to local model file (Whisper / Vosk) */
  modelPath?: string;
  apiKey?: string;
}

// ─── Synthesis (TTS) ─────────────────────────────────────────────────────────

export type SynthesisProvider = 'elevenlabs' | 'azure' | 'google' | 'pico' | 'mock';

export interface SynthesisConfig {
  provider: SynthesisProvider;
  voice?: string;
  language?: string;
  outputFormat?: AudioEncoding;
  apiKey?: string;
  speed?: number;
  pitch?: number;
}

export interface SpeechSegment {
  text: string;
  audio: Buffer;
  durationMs: number;
  format: AudioFormat;
}

// ─── Wake Word ───────────────────────────────────────────────────────────────

export type WakeWordProvider = 'porcupine' | 'snowboy' | 'openwakeword' | 'mock';

export interface WakeWordConfig {
  provider: WakeWordProvider;
  keywords: string[];
  sensitivity?: number;
  modelPath?: string;
  accessKey?: string;
}

export interface WakeWordDetection {
  keyword: string;
  timestamp: number;
  score: number;
}

// ─── Conversation ─────────────────────────────────────────────────────────────

export interface VoiceConversationTurn {
  role: 'user' | 'assistant';
  text: string;
  audioBuffer?: Buffer;
  timestamp: Date;
}

export interface VoiceConversation {
  id: string;
  turns: VoiceConversationTurn[];
  startedAt: Date;
  active: boolean;
}

// ─── Streaming ────────────────────────────────────────────────────────────────

export interface StreamingConfig {
  chunkSizeMs?: number;
  outputFormat?: AudioFormat;
  enableVAD?: boolean;
}

export type VoiceServiceEvent =
  | 'listening:start'
  | 'listening:stop'
  | 'transcript'
  | 'wakeword'
  | 'synthesis:start'
  | 'synthesis:end'
  | 'stream:chunk'
  | 'error';
