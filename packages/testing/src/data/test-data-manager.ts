/**
 * @nexus/testing — Test Data Manager
 */

export class TestDataManager {
  generateSyntheticUser(): { id: string; name: string; email: string; ssnMasked: string } {
    return {
      id: `usr-${Date.now()}`,
      name: 'Jane Doe',
      email: 'jane.doe@synthetic.test',
      ssnMasked: 'XXX-XX-6789',
    };
  }
}
