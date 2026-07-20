// src/permissions/permission-service.ts
import { Logger } from '../utils/logger';
import { AIRequest } from '../types/ai-types';

/**
 * PermissionService – validates whether a given request is allowed based on
 * configured permission mode. Modes:
 *   - readOnly: only informational queries are allowed.
 *   - askEveryAction: every potentially mutating request must be approved.
 *   - autoApproveSafe: safe tasks (e.g., readFile) are auto‑approved.
 *   - fullAutonomous: all actions allowed.
 */
export type PermissionMode = 'readOnly' | 'askEveryAction' | 'autoApproveSafe' | 'fullAutonomous';

export class PermissionService {
  private mode: PermissionMode = 'askEveryAction'; // default

  constructor() {
    Logger.info('PermissionService initialized', { mode: this.mode });
  }

  setMode(mode: PermissionMode): void {
    this.mode = mode;
    Logger.info('Permission mode changed', { mode });
  }

  /** Determines if a request is allowed without explicit approval */
  isAllowed(request: AIRequest): boolean {
    // Very naive check: if request metadata contains flag "autoApprove": true, allow.
    if (this.mode === 'fullAutonomous') return true;
    if (this.mode === 'readOnly') {
      // Disallow any request that likely mutates – if prompt contains keywords.
      const mutating = /create|delete|write|rename|refactor|update|install|run/i.test(request.prompt);
      return !mutating;
    }
    if (this.mode === 'autoApproveSafe') {
      const safe = /read|explain|search|show|list/i.test(request.prompt);
      return safe;
    }
    // askEveryAction – deny by default, caller must prompt user.
    return false;
  }
}
