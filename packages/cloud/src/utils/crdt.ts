/**
 * @nexus/cloud — Conflict-Free Replicated Data Types (CRDT) Utilities
 *
 * Implements Vector Clocks, Last-Write-Wins (LWW) Registers, and character-level Sequence CRDTs
 * to guarantee eventual consistency in distributed offline-first editing.
 */

export type ClockComparison = 'BEFORE' | 'AFTER' | 'CONCURRENT' | 'EQUAL';

export class VectorClock {
  private _clock: Record<string, number> = {};

  constructor(clock?: Record<string, number>) {
    if (clock) {
      this._clock = { ...clock };
    }
  }

  get clock(): Record<string, number> {
    return { ...this._clock };
  }

  increment(clientId: string): void {
    this._clock[clientId] = (this._clock[clientId] || 0) + 1;
  }

  set(clientId: string, value: number): void {
    this._clock[clientId] = value;
  }

  get(clientId: string): number {
    return this._clock[clientId] || 0;
  }

  merge(other: VectorClock): void {
    const keys = new Set([...Object.keys(this._clock), ...Object.keys(other._clock)]);
    for (const key of keys) {
      this._clock[key] = Math.max(this.get(key), other.get(key));
    }
  }

  compare(other: VectorClock): ClockComparison {
    let greater = false;
    let lesser = false;

    const keys = new Set([...Object.keys(this._clock), ...Object.keys(other._clock)]);

    for (const key of keys) {
      const v1 = this.get(key);
      const v2 = other.get(key);

      if (v1 > v2) greater = true;
      if (v1 < v2) lesser = true;
    }

    if (greater && lesser) return 'CONCURRENT';
    if (greater) return 'AFTER';
    if (lesser) return 'BEFORE';
    return 'EQUAL';
  }
}

/** Last-Write-Wins (LWW) Register */
export class LWWRegister<T> {
  constructor(
    public value: T,
    public timestamp: number,
    public clientId: string
  ) {}

  merge(other: LWWRegister<T>): void {
    if (other.timestamp > this.timestamp) {
      this.value = other.value;
      this.timestamp = other.timestamp;
      this.clientId = other.clientId;
    } else if (other.timestamp === this.timestamp) {
      // Break ties deterministically using client ID comparison
      if (other.clientId > this.clientId) {
        this.value = other.value;
        this.timestamp = other.timestamp;
        this.clientId = other.clientId;
      }
    }
  }
}

/** Last-Write-Wins Element Map */
export class LWWMap<K, V> {
  private _store: Map<K, LWWRegister<V>> = new Map();

  set(key: K, value: V, clientId: string): void {
    const register = new LWWRegister(value, Date.now(), clientId);
    this._store.set(key, register);
  }

  get(key: K): V | undefined {
    return this._store.get(key)?.value;
  }

  getRegister(key: K): LWWRegister<V> | undefined {
    return this._store.get(key);
  }

  keys(): K[] {
    return Array.from(this._store.keys());
  }

  delete(key: K, clientId: string): void {
    // Standard tombstone model is simulated by register containing undefined values
    const register = new LWWRegister<any>(undefined, Date.now(), clientId);
    this._store.set(key, register);
  }

  merge(other: LWWMap<K, V>): void {
    for (const key of other.keys()) {
      const otherReg = other.getRegister(key);
      if (!otherReg) continue;

      const thisReg = this._store.get(key);
      if (!thisReg) {
        this._store.set(key, new LWWRegister(otherReg.value, otherReg.timestamp, otherReg.clientId));
      } else {
        thisReg.merge(otherReg);
      }
    }
  }

  toObject(): Record<string, V> {
    const obj = {} as Record<string, V>;
    for (const [k, reg] of this._store.entries()) {
      if (reg.value !== undefined) {
        obj[String(k)] = reg.value;
      }
    }
    return obj;
  }
}

/** Light-weight sequence CRDT character class */
export interface CRDTChar {
  id: string; // Fractional position index like "0.5" or "0.1.5"
  value: string;
  clientId: string;
}

export class CRDTText {
  private _chars: CRDTChar[] = [];

  constructor(initial = '') {
    // Generate initial chars with incremental fractional indices
    for (let i = 0; i < initial.length; i++) {
      const fraction = (i + 1) / (initial.length + 1);
      this._chars.push({
        id: String(fraction),
        value: initial[i],
        clientId: 'system',
      });
    }
  }

  toString(): string {
    return this._chars.map(c => c.value).join('');
  }

  get chars(): CRDTChar[] {
    return [...this._chars];
  }

  insert(char: string, index: number, clientId: string): CRDTChar {
    const leftId = index > 0 ? this._chars[index - 1].id : '0';
    const rightId = index < this._chars.length ? this._chars[index].id : '1';

    const newId = this._generatePositionBetween(leftId, rightId, clientId);
    const newChar: CRDTChar = { id: newId, value: char, clientId };

    this._chars.splice(index, 0, newChar);
    return newChar;
  }

  delete(index: number): CRDTChar {
    const deleted = this._chars[index];
    this._chars.splice(index, 1);
    return deleted;
  }

  integrate(remoteChar: CRDTChar, operation: 'insert' | 'delete'): void {
    const existingIndex = this._chars.findIndex(c => c.id === remoteChar.id);

    if (operation === 'delete') {
      if (existingIndex !== -1) {
        this._chars.splice(existingIndex, 1);
      }
      return;
    }

    if (operation === 'insert') {
      if (existingIndex !== -1) return; // already inserted

      // Find correct sorted position based on fractional index string
      let insertIndex = 0;
      while (
        insertIndex < this._chars.length &&
        (this._chars[insertIndex].id < remoteChar.id ||
          (this._chars[insertIndex].id === remoteChar.id && this._chars[insertIndex].clientId < remoteChar.clientId))
      ) {
        insertIndex++;
      }

      this._chars.splice(insertIndex, 0, remoteChar);
    }
  }

  private _generatePositionBetween(left: string, right: string, clientId: string): string {
    const leftArr = left.split('.').map(Number);
    const rightArr = right.split('.').map(Number);
    const newArr: number[] = [];

    let depth = 0;
    while (true) {
      const l = leftArr[depth] || 0;
      const r = rightArr[depth] || (depth === 0 ? 1 : 9);

      if (r - l > 1) {
        newArr.push(Math.floor((l + r) / 2));
        break;
      }

      newArr.push(l);
      depth++;
    }

    // append client ID suffix to guarantee global uniqueness
    return `${newArr.join('.')}-${clientId}`;
  }
}
