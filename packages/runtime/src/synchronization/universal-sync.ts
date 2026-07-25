/**
 * @nexus/runtime — Universal Device Synchronization (CRDT)
 */

export interface CrdtStateVector {
  deviceId: string;
  clock: number;
  dataHash: string;
}

export class UniversalSync {
  private _stateVectors = new Map<string, CrdtStateVector>();

  updateDeviceClock(deviceId: string, dataContent: string): CrdtStateVector {
    const current = this._stateVectors.get(deviceId);
    const newClock = (current?.clock || 0) + 1;
    const vector: CrdtStateVector = {
      deviceId,
      clock: newClock,
      dataHash: `crdt-hash-${dataContent.length}-${newClock}`,
    };
    this._stateVectors.set(deviceId, vector);
    return vector;
  }

  resolveConflict(localVector: CrdtStateVector, remoteVector: CrdtStateVector): CrdtStateVector {
    return localVector.clock >= remoteVector.clock ? localVector : remoteVector;
  }
}
