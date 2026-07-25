/**
 * @nexus/plugins — Signature Verifier
 *
 * Validates the digital signature of a plugin package.
 * Phase 12: SHA-256 hash verification.
 * Phase 13: RSA/ECDSA certificate chain validation.
 */

import * as crypto from 'crypto';
import * as fs from 'fs';

export interface ISignatureVerificationResult {
  valid: boolean;
  reason?: string;
  algorithm: string;
  computedHash: string;
  expectedHash?: string;
}

export class SignatureVerifier {
  /**
   * Compute the SHA-256 hash of a file.
   */
  hashFile(filePath: string): string {
    const content = fs.readFileSync(filePath);
    return crypto.createHash('sha256').update(content).digest('hex');
  }

  /**
   * Verify a plugin archive against a known signature.
   * `signature` is the expected hex-encoded SHA-256 hash of the .nexusx archive.
   */
  verify(archivePath: string, expectedSignature: string): ISignatureVerificationResult {
    const algorithm = 'sha256';
    try {
      const computedHash = this.hashFile(archivePath);
      const valid = computedHash === expectedSignature.toLowerCase();
      return {
        valid,
        computedHash,
        expectedHash: expectedSignature,
        algorithm,
        reason: valid ? undefined : 'Hash mismatch — package may be tampered',
      };
    } catch (err) {
      return {
        valid: false,
        computedHash: '',
        algorithm,
        reason: `Failed to read archive: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }

  /**
   * Verify raw content buffer against an expected hash.
   */
  verifyBuffer(content: Buffer, expectedHash: string): boolean {
    const hash = crypto.createHash('sha256').update(content).digest('hex');
    return hash === expectedHash.toLowerCase();
  }
}
