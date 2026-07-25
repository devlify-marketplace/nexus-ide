/**
 * @nexus/cloud — Sharing Manager
 *
 * Implements expiring, password-protected secure sharing links for cloud workspaces,
 * supporting granular access roles and leases.
 */

import * as crypto from 'crypto';
import { WorkspaceRole } from '../models/workspace';
import { CloudLogger } from '../utils/logger';

export interface ShareLink {
  token: string;
  workspaceId: string;
  role: WorkspaceRole;
  passwordHash?: string;
  expiresAt?: number;
  maxUses?: number;
  usesCount: number;
  active: boolean;
}

export class SharingManager {
  private readonly _logger = new CloudLogger('SharingManager');
  private readonly _shareLinks = new Map<string, ShareLink>(); // token -> ShareLink

  /** Create a new secure share link */
  createShareLink(
    workspaceId: string,
    role: WorkspaceRole,
    options: {
      password?: string;
      expiresInMs?: number;
      maxUses?: number;
    } = {}
  ): ShareLink {
    const token = crypto.randomBytes(16).toString('hex');
    const passwordHash = options.password
      ? crypto.createHash('sha256').update(options.password).digest('hex')
      : undefined;

    const expiresAt = options.expiresInMs ? Date.now() + options.expiresInMs : undefined;

    const shareLink: ShareLink = {
      token,
      workspaceId,
      role,
      passwordHash,
      expiresAt,
      maxUses: options.maxUses,
      usesCount: 0,
      active: true,
    };

    this._shareLinks.set(token, shareLink);
    this._logger.info(`Sharing link created for workspace ${workspaceId} with role ${role}`);
    return shareLink;
  }

  /** Validate sharing token and verify password if protected */
  validateAccess(token: string, password?: string): { workspaceId: string; role: WorkspaceRole } {
    const link = this._shareLinks.get(token);
    if (!link || !link.active) {
      throw new Error('Sharing link is invalid, has expired, or has been revoked');
    }

    // Check expiration
    if (link.expiresAt && Date.now() > link.expiresAt) {
      link.active = false;
      this._shareLinks.set(token, link);
      throw new Error('Sharing link has expired');
    }

    // Check usage limits
    if (link.maxUses && link.usesCount >= link.maxUses) {
      link.active = false;
      this._shareLinks.set(token, link);
      throw new Error('Sharing link usage limit reached');
    }

    // Verify password
    if (link.passwordHash) {
      if (!password) {
        throw new Error('Password required to access this workspace');
      }
      const hashed = crypto.createHash('sha256').update(password).digest('hex');
      if (hashed !== link.passwordHash) {
        throw new Error('Incorrect password');
      }
    }

    // Increment usages count
    link.usesCount++;
    this._shareLinks.set(token, link);

    return {
      workspaceId: link.workspaceId,
      role: link.role,
    };
  }

  /** Deactivate a share link immediately */
  revokeShareLink(token: string): void {
    const link = this._shareLinks.get(token);
    if (link) {
      link.active = false;
      this._shareLinks.set(token, link);
      this._logger.info(`Sharing link ${token} revoked`);
    }
  }
}
