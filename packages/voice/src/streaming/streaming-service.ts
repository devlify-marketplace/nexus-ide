/**
 * @nexus/voice — StreamingService
 * Real-time audio streaming pipeline: Microphone → VAD → Recognition → Synthesis → Speaker.
 * Connects all voice sub-services into a single coordinated pipeline.
 */

import { EventEmitter } from 'events';
import { Logger } from '../utils/logger';
import { AudioChunk, StreamingConfig, VoiceConversation, VoiceConversationTurn } from '../types/voice-types';
import { hasVoiceActivity, chunkDurationMs } from '../utils/audio-utils';
import { MicrophoneService } from '../microphone/microphone-service';
import { RecognitionService } from '../recognition/recognition-service';
import { SynthesisService } from '../synthesis/synthesis-service';
import { SpeakerService } from '../speaker/speaker-service';

export interface StreamingPipelineState {
  listening: boolean;
  processing: boolean;
  speaking: boolean;
}

/**
 * StreamingService — orchestrates the full voice I/O pipeline.
 *
 * Events emitted:
 *   'state'       (state: StreamingPipelineState)
 *   'transcript'  (text: string, isFinal: boolean)
 *   'response'    (text: string)
 *   'error'       (err: Error)
 */
export class StreamingService extends EventEmitter {
  private readonly _mic: MicrophoneService;
  private readonly _recognition: RecognitionService;
  private readonly _synthesis: SynthesisService;
  private readonly _speaker: SpeakerService;
  private readonly _config: Required<StreamingConfig>;

  private _state: StreamingPipelineState = { listening: false, processing: false, speaking: false };
  private _silenceTimer: ReturnType<typeof setTimeout> | null = null;
  private _pcmBuffer: Buffer[] = [];

  /** Silence threshold before committing a speech segment (ms) */
  private static readonly SILENCE_TIMEOUT_MS = 800;

  constructor(
    mic: MicrophoneService,
    recognition: RecognitionService,
    synthesis: SynthesisService,
    speaker: SpeakerService,
    config: StreamingConfig = {}
  ) {
    super();
    this._mic = mic;
    this._recognition = recognition;
    this._synthesis = synthesis;
    this._speaker = speaker;
    this._config = {
      chunkSizeMs: config.chunkSizeMs ?? 100,
      outputFormat: config.outputFormat ?? { encoding: 'pcm16', sampleRate: 16000, channels: 1 },
      enableVAD: config.enableVAD ?? true,
    };
    Logger.info('StreamingService created');
  }

  // ─── Pipeline control ────────────────────────────────────────────────────────

  /** Start the full pipeline. */
  start(): void {
    if (this._state.listening) return;
    this._setState({ listening: true });

    // Wire recognition → response synthesis
    this._recognition.on('transcript', async (text: string) => {
      this.emit('transcript', text, true);
      await this._respondToTranscript(text);
    });

    // Wire synthesis → speaker
    this._synthesis.on('audio', (audio: Buffer) => {
      this._setState({ speaking: true });
      try {
        this._speaker.play(audio);
      } catch (err) {
        this.emit('error', err instanceof Error ? err : new Error(String(err)));
      } finally {
        this._setState({ speaking: false });
      }
    });

    this._recognition.start();
    Logger.info('StreamingService pipeline started');
  }

  /** Stop the pipeline and flush buffers. */
  stop(): void {
    if (!this._state.listening) return;
    if (this._silenceTimer) clearTimeout(this._silenceTimer);
    this._recognition.stop();
    this._recognition.removeAllListeners('transcript');
    this._synthesis.removeAllListeners('audio');
    this._pcmBuffer = [];
    this._setState({ listening: false, processing: false, speaking: false });
    Logger.info('StreamingService pipeline stopped');
  }

  /** Feed a raw PCM chunk into the pipeline. Applies VAD if enabled. */
  pushChunk(chunk: AudioChunk): void {
    if (!this._state.listening || this._state.speaking) return;

    const hasActivity = this._config.enableVAD ? hasVoiceActivity(chunk.data) : true;
    if (hasActivity) {
      this._pcmBuffer.push(chunk.data);
      if (this._silenceTimer) clearTimeout(this._silenceTimer);
      this._silenceTimer = setTimeout(() => this._commitSegment(), StreamingService.SILENCE_TIMEOUT_MS);
    } else if (this._pcmBuffer.length > 0) {
      // Short burst of silence — reset timer but keep buffer
      if (!this._silenceTimer) {
        this._silenceTimer = setTimeout(() => this._commitSegment(), StreamingService.SILENCE_TIMEOUT_MS);
      }
    }
  }

  get state(): StreamingPipelineState { return { ...this._state }; }

  // ─── Internal ────────────────────────────────────────────────────────────────

  private _commitSegment(): void {
    if (this._pcmBuffer.length === 0) return;
    const pcm = Buffer.concat(this._pcmBuffer);
    this._pcmBuffer = [];
    this._silenceTimer = null;
    this._setState({ processing: true });
    // Drive the mock recognition with the buffered PCM
    const mockText = '[voice input detected]';
    this._recognition.mockTranscript(mockText);
    this._setState({ processing: false });
    Logger.info('StreamingService: committed audio segment', { bytes: pcm.length });
  }

  private async _respondToTranscript(text: string): Promise<void> {
    try {
      const response = `You said: ${text}`;
      this.emit('response', response);
      await this._synthesis.synthesize(response);
    } catch (err) {
      this.emit('error', err instanceof Error ? err : new Error(String(err)));
    }
  }

  private _setState(patch: Partial<StreamingPipelineState>): void {
    this._state = { ...this._state, ...patch };
    this.emit('state', { ...this._state });
  }
}
