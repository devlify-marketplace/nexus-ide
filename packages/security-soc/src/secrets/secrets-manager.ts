/**
 * @nexus/security-soc — Secrets Manager
 */

export class SecretsManager {
  private _secrets = new Map<string, string>();

  storeSecret(key: string, secretValue: string): void {
    this._secrets.set(key, secretValue);
  }

  redactText(text: string): string {
    let result = text;
    for (const secretVal of this._secrets.values()) {
      if (secretVal.length > 3) {
        result = result.split(secretVal).join('[REDACTED_SECRET]');
      }
    }
    return result;
  }
}
