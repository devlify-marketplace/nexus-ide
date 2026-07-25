/**
 * @nexus/enterprise — Policy Manager
 */

export interface EnterprisePolicies {
  minPasswordLength: number;
  requireMFA: boolean;
  allowedDevices: string[];
  aiUsageAllowed: boolean;
  dataRetentionDays: number;
}

export class PolicyManager {
  private _policies: EnterprisePolicies = {
    minPasswordLength: 12,
    requireMFA: true,
    allowedDevices: ['corporate-mac', 'corporate-win'],
    aiUsageAllowed: true,
    dataRetentionDays: 90,
  };

  getPolicies(): EnterprisePolicies {
    return { ...this._policies };
  }

  updatePolicies(patch: Partial<EnterprisePolicies>): EnterprisePolicies {
    this._policies = { ...this._policies, ...patch };
    return this.getPolicies();
  }

  validatePassword(password: string): boolean {
    return password.length >= this._policies.minPasswordLength;
  }
}
