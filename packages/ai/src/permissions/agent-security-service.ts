// packages/agents/src/security/agent-security-service.ts
import { Logger } from '../utils/logger';
import { AgentDefinition } from '../types/agent-types';

/**
 * AgentSecurityService – enforces sandboxing and tool-level permissions.
 *
 * Permission levels:
 *  - read: agent may only read files and query APIs.
 *  - write: agent may also write/create/delete files.
 *  - execute: agent may also run terminal commands.
 *  - admin: full access including secret management.
 */
export type PermissionLevel = 'read' | 'write' | 'execute' | 'admin';

const DEFAULT_PERMISSIONS: Record<string, PermissionLevel> = {
  'agent-architect':     'read',
  'agent-frontend':      'write',
  'agent-backend':       'write',
  'agent-mobile':        'write',
  'agent-database':      'write',
  'agent-devops':        'execute',
  'agent-security':      'read',
  'agent-testing':       'execute',
  'agent-documentation': 'write',
  'agent-ai':            'write',
  'agent-cloud':         'execute',
  'agent-performance':   'read',
  'agent-accessibility': 'read',
  'agent-api':           'write',
  'agent-ux':            'read',
  'agent-research':      'read',
  'agent-reviewer':      'read',
  'agent-planner':       'read',
  'agent-release':       'execute',
};

export class AgentSecurityService {
  private readonly permissions = new Map<string, PermissionLevel>(
    Object.entries(DEFAULT_PERMISSIONS),
  );
  private readonly auditLog: Array<{ agentId: string; tool: string; allowed: boolean; at: Date }> = [];

  constructor() {
    Logger.info('AgentSecurityService initialized');
  }

  setPermission(agentId: string, level: PermissionLevel): void {
    this.permissions.set(agentId, level);
    Logger.info('Permission updated', { agentId, level });
  }

  getPermission(agentId: string): PermissionLevel {
    return this.permissions.get(agentId) ?? 'read';
  }

  /** Returns true if the agent is allowed to use the given tool */
  isToolAllowed(agent: AgentDefinition, tool: string): boolean {
    const level = this.getPermission(agent.id);
    let allowed: boolean;

    if (tool === 'readFile' || tool === 'searchFiles') {
      allowed = ['read', 'write', 'execute', 'admin'].includes(level);
    } else if (tool === 'writeFile' || tool === 'createFile' || tool === 'deleteFile' || tool === 'renameFile') {
      allowed = ['write', 'execute', 'admin'].includes(level);
    } else if (tool === 'runCommand') {
      allowed = ['execute', 'admin'].includes(level);
    } else {
      allowed = level === 'admin';
    }

    this.auditLog.push({ agentId: agent.id, tool, allowed, at: new Date() });
    if (!allowed) Logger.warn('Tool access denied', { agentId: agent.id, tool, level });
    return allowed;
  }

  getAuditLog() {
    return [...this.auditLog];
  }
}
