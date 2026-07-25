/**
 * @nexus/marketplace — Billing & Licensing Service
 */

export interface LicenseKey {
  licenseId: string;
  packageId: string;
  licenseeEmail: string;
  expiresAt: number;
}

export class BillingService {
  issueLicense(packageId: string, licenseeEmail: string, validDays = 365): LicenseKey {
    return {
      licenseId: `lic-${Date.now()}`,
      packageId,
      licenseeEmail,
      expiresAt: Date.now() + validDays * 86400 * 1000,
    };
  }

  validateLicense(licenseKey: LicenseKey): boolean {
    return licenseKey.expiresAt > Date.now();
  }
}
