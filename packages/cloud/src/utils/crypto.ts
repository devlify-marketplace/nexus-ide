/**
 * @nexus/cloud — Cryptographic Utilities
 *
 * Implements AES-256-GCM buffer encryption and decryption for E2EE cloud workspace backups.
 */

import * as crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const SALT_LENGTH = 16;
const KEY_LENGTH = 32;
const PBKDF2_ITERATIONS = 10000;

export class CloudCrypto {
  /** Hash buffer or string using SHA-256 */
  static sha256(data: string | Buffer): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  /** Derives key from passphrase and salt */
  static deriveKey(passphrase: string, salt: Buffer): Buffer {
    return crypto.pbkdf2Sync(passphrase, salt, PBKDF2_ITERATIONS, KEY_LENGTH, 'sha256');
  }

  /** Encrypt buffer using AES-256-GCM */
  static encrypt(data: Buffer, passphrase: string): Buffer {
    const salt = crypto.randomBytes(SALT_LENGTH);
    const key = this.deriveKey(passphrase, salt);
    const iv = crypto.randomBytes(IV_LENGTH);

    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    const encrypted = Buffer.concat([cipher.update(data), cipher.final()]);
    const authTag = cipher.getAuthTag();

    // Format: [salt_length_byte (1)] [salt] [iv] [authTag] [encryptedData]
    const header = Buffer.alloc(1);
    header.writeUInt8(SALT_LENGTH, 0);

    return Buffer.concat([header, salt, iv, authTag, encrypted]);
  }

  /** Decrypt buffer using AES-256-GCM */
  static decrypt(encryptedBuffer: Buffer, passphrase: string): Buffer {
    const saltLength = encryptedBuffer.readUInt8(0);
    const salt = encryptedBuffer.subarray(1, 1 + saltLength);
    const iv = encryptedBuffer.subarray(1 + saltLength, 1 + saltLength + IV_LENGTH);
    const authTag = encryptedBuffer.subarray(
      1 + saltLength + IV_LENGTH,
      1 + saltLength + IV_LENGTH + 16
    );
    const encryptedData = encryptedBuffer.subarray(1 + saltLength + IV_LENGTH + 16);

    const key = this.deriveKey(passphrase, salt);
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    return Buffer.concat([decipher.update(encryptedData), decipher.final()]);
  }
}
