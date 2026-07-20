/**
 * @nexus/git — Authentication Service Stub
 * Provides placeholder methods for OAuth and SSH authentication.
 * Real implementation will be added in later phases.
 */

export interface OAuthProviderConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  scopes: string[];
}

export interface SSHKey {
  /** Identifier for the key, e.g., nickname */
  id: string;
  /** PEM‑encoded private key */
  privateKey: string;
  /** Optional passphrase */
  passphrase?: string;
}

export class AuthService {
  /** Store OAuth configuration per provider (github, gitlab, bitbucket) */
  private oauthConfigs: Record<string, OAuthProviderConfig> = {};

  /** Store user SSH keys */
  private sshKeys: Record<string, SSHKey> = {};

  /** Register OAuth config for a provider */
  registerOAuth(provider: string, config: OAuthProviderConfig): void {
    this.oauthConfigs[provider] = config;
    // In a real implementation we would persist securely (keyring, OS vault)
  }

  /** Retrieve registered OAuth config */
  getOAuthConfig(provider: string): OAuthProviderConfig | undefined {
    return this.oauthConfigs[provider];
  }

  /** Add an SSH key */
  addSSHKey(key: SSHKey): void {
    this.sshKeys[key.id] = key;
  }

  /** Get stored SSH key by id */
  getSSHKey(id: string): SSHKey | undefined {
    return this.sshKeys[id];
  }

  /** Remove an SSH key */
  removeSSHKey(id: string): void {
    delete this.sshKeys[id];
  }

  /** Placeholder for performing OAuth flow – to be implemented later */
  async obtainAccessToken(provider: string): Promise<string> {
    const cfg = this.getOAuthConfig(provider);
    if (!cfg) throw new Error(`OAuth config for ${provider} not found`);
    // Stub: return a dummy token; actual flow requires electron browser windows etc.
    return `dummy-token-${provider}`;
  }
}
