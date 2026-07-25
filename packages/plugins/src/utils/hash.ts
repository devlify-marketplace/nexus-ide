/**
 * @nexus/plugins — Utilities: Hash
 */

import * as crypto from 'crypto';

export function sha256(input: string | Buffer): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}

export function md5(input: string | Buffer): string {
  return crypto.createHash('md5').update(input).digest('hex');
}

export function randomHex(bytes = 16): string {
  return crypto.randomBytes(bytes).toString('hex');
}

export function randomId(prefix = ''): string {
  return `${prefix}${randomHex(8)}`;
}
