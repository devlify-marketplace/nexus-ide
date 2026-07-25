/**
 * @nexus/security-soc — Threat Intelligence Service
 */

export interface ThreatMitreMapping {
  techniqueId: string;
  techniqueName: string;
  tactic: string;
}

export class ThreatIntelService {
  lookupIoc(indicator: string): { isMalicious: boolean; mitreMapping?: ThreatMitreMapping } {
    if (indicator.includes('malware') || indicator.includes('192.0.2.1')) {
      return {
        isMalicious: true,
        mitreMapping: {
          techniqueId: 'T1059',
          techniqueName: 'Command and Scripting Interpreter',
          tactic: 'Execution',
        },
      };
    }
    return { isMalicious: false };
  }
}
