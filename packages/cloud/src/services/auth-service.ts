/**
 * @nexus/cloud — Authentication Service
 */

import { AuthManager, UserSessionPayload } from '../authentication/auth-manager';

export class AuthenticationService {
  constructor(private readonly authManager: AuthManager) {}

  async login(
    provider: 'google' | 'microsoft' | 'github' | 'gitlab',
    code: string,
    deviceId: string
  ): Promise<string> {
    return this.authManager.loginWithOAuth(provider, code, deviceId);
  }

  async verifySession(token: string): Promise<UserSessionPayload> {
    return this.authManager.validateToken(token);
  }

  async setupMfa(userId: string): Promise<string> {
    return this.authManager.enableMfa(userId);
  }

  async verifyMfa(token: string, code: string): Promise<boolean> {
    return this.authManager.verifyMfa(token, code);
  }

  registerTrustedDevice(deviceId: string): boolean {
    return this.authManager.verifyDevice(deviceId);
  }

  async logout(token: string): Promise<void> {
    this.authManager.logout(token);
  }
}
