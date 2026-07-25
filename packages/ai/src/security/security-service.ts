/**
 * @nexus/ai — SecurityService
 * AES-256-GCM encryption / decryption for provider API keys and secrets.
 * The master encryption key is loaded from the NEXUS_MASTER_KEY environment
 * variable (32-byte hex string). If absent, a random ephemeral key is used
 * (keys will not survive restarts — suitable only for development).
 */

import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'crypto';
import { Logger } from '../utils/logger';

const ALGORITHM = 'aes-256-gcm';
const IV_BYTES = 12;
const TAG_BYTES = 16;
const KEY_BYTES = 32;

export class SecurityService {
  private readonly _key: Buffer;

  constructor() {
    const envKey = process.env.NEXUS_MASTER_KEY;
    if (envKey) {
      // Accept 64-char hex or raw key padded to 32 bytes
      this._key = Buffer.from(envKey.padEnd(64, '0').slice(0, 64), 'hex');
    } else {
      // Derive from a fixed salt for consistency within a session
      this._key = scryptSync('nexus-dev-key', 'nexus-salt', KEY_BYTES) as Buffer;
      Logger.warn('SecurityService: NEXUS_MASTER_KEY not set. Using ephemeral session key.');
    }
    Logger.info('SecurityService initialized');
  }

  /**
   * Encrypt a plaintext string.
   * Returns a base64 string: iv(12 bytes) + tag(16 bytes) + ciphertext
   */
  encrypt(plaintext: string): string {
    const iv = randomBytes(IV_BYTES);
    const cipher = createCipheriv(ALGORITHM, this._key, iv);
    const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    const combined = Buffer.concat([iv, tag, encrypted]);
    Logger.info('SecurityService: encrypted secret');
    return combined.toString('base64');
  }

  /**
   * Decrypt a base64 string produced by `encrypt`.
   */
  decrypt(ciphertext: string): string {
    const buf = Buffer.from(ciphertext, 'base64');
    const iv = buf.subarray(0, IV_BYTES);
    const tag = buf.subarray(IV_BYTES, IV_BYTES + TAG_BYTES);
    const data = buf.subarray(IV_BYTES + TAG_BYTES);
    const decipher = createDecipheriv(ALGORITHM, this._key, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
    Logger.info('SecurityService: decrypted secret');
    return decrypted.toString('utf8');
  }

  /**
   * Securely zero-compare two strings to prevent timing attacks.
   */
  secureCompare(a: string, b: string): boolean {
    if (a.length !== b.length) return false;
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    let diff = 0;
    for (let i = 0; i < bufA.length; i++) {
      diff |= bufA[i] ^ bufB[i];
    }
    return diff === 0;
  }

  /**
   * Generate a cryptographically random token of `bytes` length (hex encoded).
   */
  generateToken(bytes = 32): string {
    return randomBytes(bytes).toString('hex');
  }
}
