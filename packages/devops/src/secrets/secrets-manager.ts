/**
 * @nexus/devops — Secrets Manager (Sanitized)
 */

export class SecretsManager {
  private _secrets = new Map<string, string>();

  setSecret(key: string, value: string): void {
    this._secrets.set(key, value);
  }

  getSecret(key: string): string | undefined {
    return this._secrets.get(key);
  }

  sanitizeLog(message: string): string {
    let sanitized = message;
    for (const secretVal of this._secrets.values()) {
      if (secretVal.length > 2) {
        sanitized = sanitized.split(secretVal).join('[REDACTED_SECRET]');
      }
    }
    return sanitized;
  }
}
