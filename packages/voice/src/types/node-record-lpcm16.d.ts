// Type stub for node-record-lpcm16 — no @types package available.
declare module 'node-record-lpcm16' {
  import { Readable } from 'stream';
  export interface RecordOptions {
    sampleRate?: number;
    channels?: number;
    compress?: boolean;
    threshold?: number;
    thresholdStart?: number | null;
    thresholdEnd?: number | null;
    silence?: string;
    verbose?: boolean;
    recorder?: string;
    device?: string | null;
    audioType?: string;
  }
  export interface Recording {
    stream(): Readable;
    stop(): void;
    pause(): void;
    resume(): void;
    isPaused(): boolean;
  }
  export function record(options?: RecordOptions): Recording;
}
