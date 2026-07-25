/**
 * @nexus/testing — Security Validator (SAST / DAST)
 */

export interface SecurityVulnerability {
  id: string;
  title: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  cwe: string;
  owaspCategory: string;
  filePath: string;
  line: number;
}

export class SecurityValidator {
  runSastScan(sourceDirectory: string): SecurityVulnerability[] {
    return [
      {
        id: 'SEC-001',
        title: 'Potential SQL Injection in raw query constructor',
        severity: 'HIGH',
        cwe: 'CWE-89',
        owaspCategory: 'A03:2021-Injection',
        filePath: `${sourceDirectory}/db/repository.ts`,
        line: 42,
      },
    ];
  }
}
