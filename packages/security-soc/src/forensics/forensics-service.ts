/**
 * @nexus/security-soc — Digital Forensics
 */

export interface ForensicsLog {
  timestamp: number;
  eventType: string;
  payloadHash: string;
}

export class ForensicsService {
  private _logs: ForensicsLog[] = [];

  logEvidence(eventType: string, payload: string): ForensicsLog {
    const entry: ForensicsLog = {
      timestamp: Date.now(),
      eventType,
      payloadHash: `sha256-${payload.length}-${Date.now()}`,
    };
    this._logs.push(entry);
    return entry;
  }

  getChainOfCustody(): ForensicsLog[] {
    return [...this._logs];
  }
}
