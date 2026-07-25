/**
 * @nexus/voice — AudioUtils
 * PCM ↔ WAV conversion helpers and audio-processing utilities.
 */

import { AudioChunk, AudioFormat } from '../types/voice-types';

// ─── WAV header constants ─────────────────────────────────────────────────────

const RIFF_MAGIC = 0x52494646; // 'RIFF'
const WAVE_MAGIC = 0x57415645; // 'WAVE'
const FMT_MAGIC  = 0x666d7420; // 'fmt '
const DATA_MAGIC = 0x64617461; // 'data'
const PCM_FORMAT = 1;          // Linear PCM
const WAV_HEADER_SIZE = 44;

// ─── WAV encoding ─────────────────────────────────────────────────────────────

/**
 * Wrap raw PCM data in a standard 44-byte RIFF/WAV header.
 */
export function pcmToWav(pcm: Buffer, format: Pick<AudioFormat, 'sampleRate' | 'channels' | 'bitDepth'>): Buffer {
  const sampleRate = format.sampleRate;
  const channels   = format.channels;
  const bitDepth   = format.bitDepth ?? 16;
  const byteRate   = sampleRate * channels * (bitDepth / 8);
  const blockAlign = channels * (bitDepth / 8);
  const dataSize   = pcm.length;
  const fileSize   = WAV_HEADER_SIZE - 8 + dataSize;

  const header = Buffer.alloc(WAV_HEADER_SIZE);
  let offset = 0;

  header.writeUInt32BE(RIFF_MAGIC, offset); offset += 4;
  header.writeUInt32LE(fileSize,   offset); offset += 4;
  header.writeUInt32BE(WAVE_MAGIC, offset); offset += 4;
  header.writeUInt32BE(FMT_MAGIC,  offset); offset += 4;
  header.writeUInt32LE(16,         offset); offset += 4; // fmt chunk size
  header.writeUInt16LE(PCM_FORMAT, offset); offset += 2; // audio format
  header.writeUInt16LE(channels,   offset); offset += 2;
  header.writeUInt32LE(sampleRate, offset); offset += 4;
  header.writeUInt32LE(byteRate,   offset); offset += 4;
  header.writeUInt16LE(blockAlign, offset); offset += 2;
  header.writeUInt16LE(bitDepth,   offset); offset += 2;
  header.writeUInt32BE(DATA_MAGIC, offset); offset += 4;
  header.writeUInt32LE(dataSize,   offset);

  return Buffer.concat([header, pcm]);
}

/**
 * Strip the 44-byte WAV header and return raw PCM data.
 * Throws if the buffer does not look like a valid WAV file.
 */
export function wavToPcm(wav: Buffer): { pcm: Buffer; format: AudioFormat } {
  if (wav.length < WAV_HEADER_SIZE) throw new Error('Buffer too small to be a WAV file');
  if (wav.readUInt32BE(0) !== RIFF_MAGIC) throw new Error('Not a RIFF file');
  if (wav.readUInt32BE(8) !== WAVE_MAGIC) throw new Error('Not a WAVE file');

  const channels   = wav.readUInt16LE(22);
  const sampleRate = wav.readUInt32LE(24);
  const bitDepth   = wav.readUInt16LE(34) as 8 | 16 | 24 | 32;
  const pcm        = wav.subarray(WAV_HEADER_SIZE);
  return { pcm, format: { encoding: 'wav', sampleRate, channels, bitDepth } };
}

// ─── AudioChunk helpers ──────────────────────────────────────────────────────

/**
 * Calculate the duration of an AudioChunk in milliseconds.
 */
export function chunkDurationMs(chunk: AudioChunk): number {
  if (chunk.encoding === 'pcm16' || chunk.encoding === 'wav') {
    const bytesPerSample = 2; // 16-bit
    const totalSamples   = chunk.data.length / (bytesPerSample * chunk.channels);
    return (totalSamples / chunk.sampleRate) * 1000;
  }
  // For compressed formats we can't trivially compute duration without decoding
  return 0;
}

/**
 * Merge multiple PCM AudioChunks (same format) into one.
 */
export function mergeChunks(chunks: AudioChunk[]): AudioChunk {
  if (chunks.length === 0) throw new Error('No chunks to merge');
  const first = chunks[0];
  const data = Buffer.concat(chunks.map((c) => c.data));
  return { ...first, data, timestamp: first.timestamp };
}

/**
 * Split a PCM buffer into chunks of `chunkSizeMs` milliseconds each.
 */
export function splitPcm(
  pcm: Buffer,
  format: Pick<AudioFormat, 'sampleRate' | 'channels'>,
  chunkSizeMs: number
): Buffer[] {
  const bytesPerSample = 2; // assume 16-bit
  const bytesPerMs = (format.sampleRate * format.channels * bytesPerSample) / 1000;
  const chunkBytes  = Math.floor(bytesPerMs * chunkSizeMs);
  const result: Buffer[] = [];
  for (let offset = 0; offset < pcm.length; offset += chunkBytes) {
    result.push(pcm.subarray(offset, offset + chunkBytes));
  }
  return result;
}

/**
 * Calculate RMS (Root Mean Square) energy of a 16-bit PCM buffer.
 * Returns a value in [0, 1] approximately representing volume.
 */
export function rms(pcm: Buffer): number {
  if (pcm.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < pcm.length - 1; i += 2) {
    const sample = pcm.readInt16LE(i);
    sum += sample * sample;
  }
  const mean = sum / (pcm.length / 2);
  return Math.sqrt(mean) / 32768;
}

/**
 * Voice-activity detection: returns `true` if the PCM buffer has significant energy.
 */
export function hasVoiceActivity(pcm: Buffer, threshold = 0.01): boolean {
  return rms(pcm) > threshold;
}
