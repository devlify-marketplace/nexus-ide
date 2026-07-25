/**
 * @nexus/enterprise — RBAC Manager
 */

export type StandardRole =
  | 'SuperAdmin'
  | 'OrgOwner'
  | 'Admin'
  | 'Manager'
  | 'TeamLead'
  | 'SeniorDev'
  | 'Developer'
  | 'QA'
  | 'SecurityEng'
  | 'DevOpsEng'
  | 'Guest';

export interface CustomRole {
  name: string;
  permissions: string[];
}

export class RbacManager {
  private _userRoles = new Map<string, Set<string>>();
  private _customRoles = new Map<string, CustomRole>();

  assignRole(userId: string, role: StandardRole | string): void {
    if (!this._userRoles.has(userId)) {
      this._userRoles.set(userId, new Set());
    }
    this._userRoles.get(userId)!.add(role);
  }

  hasRole(userId: string, role: StandardRole | string): boolean {
    return this._userRoles.get(userId)?.has(role) ?? false;
  }

  createCustomRole(name: string, permissions: string[]): CustomRole {
    const role: CustomRole = { name, permissions };
    this._customRoles.set(name, role);
    return role;
  }

  hasPermission(userId: string, permission: string): boolean {
    const roles = this._userRoles.get(userId);
    if (!roles) return false;
    if (roles.has('SuperAdmin') || roles.has('OrgOwner')) return true;

    for (const roleName of roles) {
      const custom = this._customRoles.get(roleName);
      if (custom && custom.permissions.includes(permission)) return true;
    }
    return false;
  }
}
