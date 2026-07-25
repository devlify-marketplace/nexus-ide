/**
 * @nexus/cloud — Sharing Service
 */

import { SharingManager, ShareLink } from '../sharing/sharing-manager';
import { WorkspaceRole } from '../models/workspace';

export class SharingService {
  constructor(private readonly sharingManager: SharingManager) {}

  generateLink(
    workspaceId: string,
    role: WorkspaceRole,
    options?: { password?: string; expiresInMs?: number; maxUses?: number }
  ): ShareLink {
    return this.sharingManager.createShareLink(workspaceId, role, options);
  }

  accessLink(token: string, password?: string): { workspaceId: string; role: WorkspaceRole } {
    return this.sharingManager.validateAccess(token, password);
  }

  revoke(token: string): void {
    this.sharingManager.revokeShareLink(token);
  }
}
