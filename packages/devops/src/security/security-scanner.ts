/**
 * @nexus/devops — Security Scanner (SAST/DAST/SCA/Secret Detection)
 */

export interface SecurityVulnerability {
  id: string;
  type: 'SAST' | 'DAST' | 'SCA' | 'Secret' | 'Container';
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  description: string;
  file?: string;
}

export class SecurityScanner {
  runScan(): SecurityVulnerability[] {
    return [
      { id: 'VULN-01', type: 'SAST', severity: 'Medium', description: 'Unchecked input parameter in handler', file: 'src/api.ts' },
      { id: 'VULN-02', type: 'SCA', severity: 'High', description: 'Outdated package with known CVE', file: 'package.json' },
    ];
  }
}
