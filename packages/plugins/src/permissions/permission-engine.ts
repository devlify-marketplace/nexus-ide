/**
 * @nexus/plugins — Permission Engine
 *
 * Manages the granting, denying, and auditing of plugin permissions.
 * Enforces user approval for sensitive permissions before activation.
 */

import { EventEmitter } from 'events';
import type { PluginPermission } from '../models/plugin-permission';
import { requiresUserApproval, getPermissionRisk } from '../models/plugin-permission';

export type PermissionStatus = 'granted' | 'denied' | 'pending' | 'not-requested';

export interface IPermissionRecord {
  pluginId: string;
  permission: PluginPermission;
  status: PermissionStatus;
  grantedAt?: number;
  deniedAt?: number;
  grantedBy: 'user' | 'auto' | 'policy';
}

export interface IAuditLogEntry {
  timestamp: number;
  pluginId: string;
  permission: PluginPermission;
  action: 'granted' | 'denied' | 'revoked' | 'requested';
  grantedBy?: 'user' | 'auto' | 'policy';
}

export type PermissionEngineEvents = {
  'permission:granted': IPermissionRecord;
  'permission:denied':  IPermissionRecord;
  'permission:revoked': IPermissionRecord;
  'permission:requested': { pluginId: string; permission: PluginPermission };
};

export class PermissionEngine extends EventEmitter {
  /** Map of pluginId → permission → record */
  private readonly _records: Map<string, Map<PluginPermission, IPermissionRecord>> = new Map();
  private readonly _auditLog: IAuditLogEntry[] = [];

  // ── Public API ──────────────────────────────────────────────────────────────

  /**
   * Evaluate whether a plugin has a granted permission.
   * Throws if the permission was explicitly denied.
   */
  check(pluginId: string, permission: PluginPermission): boolean {
    const record = this._getRecord(pluginId, permission);
    if (!record) return false;
    if (record.status === 'denied') return false;
    return record.status === 'granted';
  }

  /**
   * Grant a permission to a plugin (called by user approval UI or auto-grant logic).
   */
  grant(pluginId: string, permission: PluginPermission, grantedBy: 'user' | 'auto' | 'policy' = 'user'): void {
    const record: IPermissionRecord = {
      pluginId, permission, status: 'granted', grantedAt: Date.now(), grantedBy,
    };
    this._setRecord(pluginId, permission, record);
    this._audit({ pluginId, permission, action: 'granted', grantedBy });
    this.emit('permission:granted', record);
  }

  /**
   * Deny a permission. Plugin will be blocked from using that API surface.
   */
  deny(pluginId: string, permission: PluginPermission): void {
    const record: IPermissionRecord = {
      pluginId, permission, status: 'denied', deniedAt: Date.now(), grantedBy: 'user',
    };
    this._setRecord(pluginId, permission, record);
    this._audit({ pluginId, permission, action: 'denied' });
    this.emit('permission:denied', record);
  }

  /**
   * Revoke a previously-granted permission.
   */
  revoke(pluginId: string, permission: PluginPermission): void {
    const existing = this._getRecord(pluginId, permission);
    if (!existing) return;
    existing.status = 'denied';
    existing.deniedAt = Date.now();
    this._audit({ pluginId, permission, action: 'revoked' });
    this.emit('permission:revoked', existing);
  }

  /**
   * Auto-evaluate permissions for a plugin.
   * Low-risk permissions without `requiresApproval` are auto-granted.
   * Sensitive ones remain pending for user approval.
   */
  evaluate(pluginId: string, permissions: PluginPermission[]): {
    autoGranted: PluginPermission[];
    pendingApproval: PluginPermission[];
  } {
    const autoGranted: PluginPermission[] = [];
    const pendingApproval: PluginPermission[] = [];

    for (const perm of permissions) {
      const existing = this._getRecord(pluginId, perm);
      if (existing?.status === 'granted') {
        autoGranted.push(perm);
        continue;
      }
      if (existing?.status === 'denied') {
        continue;
      }
      if (!requiresUserApproval(perm) && getPermissionRisk(perm) !== 'critical') {
        this.grant(pluginId, perm, 'auto');
        autoGranted.push(perm);
      } else {
        const record: IPermissionRecord = {
          pluginId, permission: perm, status: 'pending', grantedBy: 'user',
        };
        this._setRecord(pluginId, perm, record);
        this._audit({ pluginId, permission: perm, action: 'requested' });
        this.emit('permission:requested', { pluginId, permission: perm });
        pendingApproval.push(perm);
      }
    }

    return { autoGranted, pendingApproval };
  }

  /**
   * Returns all permissions for a given plugin.
   */
  getAll(pluginId: string): IPermissionRecord[] {
    return [...(this._records.get(pluginId)?.values() ?? [])];
  }

  /**
   * Returns the full audit log.
   */
  getAuditLog(): IAuditLogEntry[] {
    return [...this._auditLog];
  }

  /**
   * Remove all permission records for a plugin (on uninstall).
   */
  removePlugin(pluginId: string): void {
    this._records.delete(pluginId);
  }

  // ── Private ─────────────────────────────────────────────────────────────────

  private _getRecord(pluginId: string, permission: PluginPermission): IPermissionRecord | undefined {
    return this._records.get(pluginId)?.get(permission);
  }

  private _setRecord(pluginId: string, permission: PluginPermission, record: IPermissionRecord): void {
    if (!this._records.has(pluginId)) {
      this._records.set(pluginId, new Map());
    }
    this._records.get(pluginId)!.set(permission, record);
  }

  private _audit(entry: Omit<IAuditLogEntry, 'timestamp'>): void {
    this._auditLog.push({ ...entry, timestamp: Date.now() });
    // Keep log bounded
    if (this._auditLog.length > 10_000) {
      this._auditLog.splice(0, 1000);
    }
  }
}
