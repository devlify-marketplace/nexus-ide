/**
 * @nexus/runtime — AI Memory System
 */

export class AiMemorySystem {
  private _memories = new Map<string, string>();

  storeMemory(key: string, value: string): void {
    this._memories.set(key, value);
  }

  getMemory(key: string): string | undefined {
    return this._memories.get(key);
  }
}
