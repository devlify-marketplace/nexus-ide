/**
 * @nexus/marketplace — Phase 27 Integration Tests
 */

import {
  MarketplaceService,
  PluginInstaller,
  AiAgentRegistry,
  ExtensionSdk,
  PublisherPortal,
  BillingService,
  PackageVerifier,
  AiMarketplaceAssistant,
} from '../packages/marketplace/src';

describe('Phase 27: Nexus Marketplace, AI Agent Ecosystem & Extension SDK', () => {

  it('should register items in catalog and perform semantic search', () => {
    const catalog = new MarketplaceService();
    catalog.registerItem({
      id: 'plugin-react-devtools',
      name: 'React DevTools Pro',
      type: 'plugin',
      publisher: 'Facebook/Meta',
      version: '4.2.0',
      rating: 4.9,
      isVerified: true,
    });

    const searchRes = catalog.search('React', 'plugin');
    expect(searchRes.length).toBe(1);
    expect(searchRes[0].publisher).toBe('Facebook/Meta');
  });

  it('should install, enable, and uninstall extensions', () => {
    const installer = new PluginInstaller();
    const inst = installer.install('plugin-react-devtools', '4.2.0');

    expect(inst.enabled).toBe(true);
    expect(installer.isInstalled('plugin-react-devtools')).toBe(true);

    expect(installer.uninstall('plugin-react-devtools')).toBe(true);
    expect(installer.isInstalled('plugin-react-devtools')).toBe(false);
  });

  it('should register AI agents and validate required permissions', () => {
    const agentReg = new AiAgentRegistry();
    agentReg.registerAgent({
      id: 'agent-security-auditor',
      name: 'Security Audit Agent',
      declaredPermissions: ['read:code', 'read:dependencies', 'write:security-reports'],
      capabilityCategory: 'security',
    });

    expect(agentReg.validatePermissions('agent-security-auditor', 'read:code')).toBe(true);
    expect(agentReg.validatePermissions('agent-security-auditor', 'execute:bash')).toBe(false);
  });

  it('should register and execute 3rd-party commands through Extension SDK', () => {
    const sdk = new ExtensionSdk();
    const api = sdk.getApi();

    api.registerCommand('extension.formatDocument', (docName: string) => `Formatted ${docName}`);
    const result = sdk.executeCommand('extension.formatDocument', 'index.ts');

    expect(result).toBe('Formatted index.ts');
  });

  it('should publish packages across release channels using Publisher Portal', () => {
    const portal = new PublisherPortal();
    const pkg = portal.publishPackage('pub-google', 'nexus-flutter-studio', 'stable');

    expect(pkg.publisherId).toBe('pub-google');
    expect(pkg.releaseChannel).toBe('stable');
  });

  it('should issue subscription license keys and validate expiry dates', () => {
    const billing = new BillingService();
    const lic = billing.issueLicense('plugin-enterprise-security', 'enterprise@acme.com', 365);

    expect(lic.licenseId).toBeDefined();
    expect(billing.validateLicense(lic)).toBe(true);
  });

  it('should verify Sigstore package binary signatures and malware cleanliness', () => {
    const verifier = new PackageVerifier();
    const verification = verifier.verifyPackage('nexus-rust-analyzer', 'sigstore-valid-sha256-signature');

    expect(verification.signatureValid).toBe(true);
    expect(verification.malwareClean).toBe(true);
  });

  it('should generate personalized extension recommendations using AI Marketplace Assistant', () => {
    const aiAsst = new AiMarketplaceAssistant();
    const recs = aiAsst.recommendExtensions('Frontend Developer', ['TypeScript', 'React']);

    expect(recs).toContain('nexus-react-devtools');
    expect(recs).toContain('nexus-ts-linter-pro');
  });

});
