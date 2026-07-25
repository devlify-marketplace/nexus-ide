/**
 * @nexus/aiops — Incident Manager
 */

export interface Incident {
  id: string;
  title: string;
  severity: 'P1' | 'P2' | 'P3' | 'P4';
  status: 'Open' | 'Investigating' | 'Resolved';
  rootCauseAnalysis: string;
}

export class IncidentManager {
  private _incidents: Incident[] = [];

  createIncident(title: string, severity: 'P1' | 'P2' | 'P3' | 'P4', rca: string): Incident {
    const inc: Incident = {
      id: `inc-${Date.now()}`,
      title,
      severity,
      status: 'Open',
      rootCauseAnalysis: rca,
    };
    this._incidents.push(inc);
    return inc;
  }

  getIncidents(): Incident[] {
    return [...this._incidents];
  }
}
