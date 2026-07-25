/**
 * @nexus/security-soc — AI Security Operations Center
 */

export interface SecurityIncident {
  id: string;
  title: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'active' | 'investigating' | 'contained' | 'resolved';
  timestamp: number;
}

export class SocDashboard {
  private _incidents: SecurityIncident[] = [];

  recordIncident(title: string, severity: SecurityIncident['severity']): SecurityIncident {
    const inc: SecurityIncident = {
      id: `soc-inc-${Date.now()}`,
      title,
      severity,
      status: 'active',
      timestamp: Date.now(),
    };
    this._incidents.push(inc);
    return inc;
  }

  getSecurityHealthScore(): number {
    const openCriticals = this._incidents.filter(i => i.severity === 'CRITICAL' && i.status === 'active').length;
    return Math.max(0, 100 - openCriticals * 25);
  }

  getIncidents(): SecurityIncident[] {
    return [...this._incidents];
  }
}
