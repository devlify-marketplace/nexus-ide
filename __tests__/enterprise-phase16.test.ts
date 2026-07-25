/**
 * @nexus/enterprise, @nexus/devops, @nexus/aiops — Phase 16 Integration & Unit Tests
 */

import {
  OrganizationManager,
  RbacManager,
  PolicyManager,
  ComplianceManager,
  AuditManager,
  AiGovernanceManager,
} from '../packages/enterprise/src';

import {
  KubernetesManager,
  DockerManager,
  CiCdManager,
  TerraformManager,
  SecretsManager,
  SecurityScanner,
} from '../packages/devops/src';

import {
  MonitoringManager,
  AnomalyDetector,
  IncidentManager,
  PredictionEngine,
  OptimizationEngine,
} from '../packages/aiops/src';

describe('Phase 16: Enterprise Platform, DevSecOps & AI Operations', () => {

  describe('Enterprise Platform', () => {
    it('should create organization and manage departments and ownership', () => {
      const orgMgr = new OrganizationManager();
      const org = orgMgr.createOrganization('Acme Corp', 'user-1');
      expect(org.id).toBeDefined();
      expect(org.name).toBe('Acme Corp');
      expect(org.slug).toBe('acme-corp');
      expect(org.ownerId).toBe('user-1');

      expect(orgMgr.transferOwnership(org.id, 'user-2')).toBe(true);
      expect(orgMgr.getOrganization(org.id)?.ownerId).toBe('user-2');

      expect(orgMgr.addDepartment(org.id, 'Data Science')).toBe(true);
      expect(orgMgr.getOrganization(org.id)?.departments).toContain('Data Science');
    });

    it('should enforce role-based access control (RBAC)', () => {
      const rbac = new RbacManager();
      rbac.assignRole('user-1', 'OrgOwner');
      rbac.assignRole('user-2', 'Developer');

      expect(rbac.hasPermission('user-1', 'deploy:prod')).toBe(true);
      expect(rbac.hasPermission('user-2', 'deploy:prod')).toBe(false);

      rbac.createCustomRole('CustomDeployer', ['deploy:prod']);
      rbac.assignRole('user-2', 'CustomDeployer');
      expect(rbac.hasPermission('user-2', 'deploy:prod')).toBe(true);
    });

    it('should enforce enterprise policies and password length', () => {
      const polMgr = new PolicyManager();
      const pols = polMgr.getPolicies();
      expect(pols.minPasswordLength).toBe(12);
      expect(pols.requireMFA).toBe(true);

      expect(polMgr.validatePassword('short')).toBe(false);
      expect(polMgr.validatePassword('LongEnoughPassword123!')).toBe(true);
    });

    it('should generate compliance reports for ISO 27001, SOC 2, GDPR', () => {
      const comp = new ComplianceManager();
      const rep = comp.generateReport('SOC2');
      expect(rep.framework).toBe('SOC2');
      expect(rep.compliant).toBe(true);
      expect(rep.checks.length).toBeGreaterThan(0);
    });

    it('should record tamper-evident audit logs', () => {
      const audit = new AuditManager();
      const e1 = audit.log('usr-1', 'CREATE_ORG', 'org-123');
      const e2 = audit.log('usr-2', 'DELETE_DB', 'db-456');

      expect(e1.hash).toBeDefined();
      expect(e2.hash).toBeDefined();
      expect(audit.getLogs().length).toBe(2);
      expect(audit.verifyIntegrity()).toBe(true);
    });

    it('should track AI token usage and calculate estimated costs', () => {
      const gov = new AiGovernanceManager();
      gov.recordPrompt('usr-1', 'Refactor function', 500);
      gov.recordPrompt('usr-1', 'Write tests', 1500);

      const report = gov.getUsageReport();
      expect(report.totalPrompts).toBe(2);
      expect(report.totalTokens).toBe(2000);
      expect(report.estimatedCostUsd).toBe(0.04);
    });
  });

  describe('DevSecOps Engine', () => {
    it('should discover Kubernetes clusters and query pods', () => {
      const k8s = new KubernetesManager();
      const cluster = k8s.connectCluster('prod-us-east', 'arn:aws:eks:us-east-1');
      expect(cluster.status).toBe('connected');

      const pods = k8s.getPods('prod-us-east', 'nexus-app');
      expect(pods.length).toBeGreaterThan(0);
      expect(pods[0].status).toBe('Running');
    });

    it('should list and control Docker containers', () => {
      const docker = new DockerManager();
      const containers = docker.listContainers();
      expect(containers.length).toBe(2);

      expect(docker.stopContainer('cnt-1')).toBe(true);
      expect(docker.listContainers().find(c => c.id === 'cnt-1')?.status).toBe('exited');
    });

    it('should trigger and track CI/CD pipelines', () => {
      const cicd = new CiCdManager();
      const run = cicd.triggerPipeline('GitHubActions', 'main');
      expect(run.status).toBe('running');

      cicd.completePipeline(run.id, 'success', 42000);
      const history = cicd.getPipelineHistory();
      expect(history.find(r => r.id === run.id)?.status).toBe('success');
    });

    it('should execute Infrastructure-as-Code (Terraform) plan & apply', () => {
      const tf = new TerraformManager();
      const plan = tf.plan('Terraform');
      expect(plan.action).toBe('plan');
      expect(plan.changes.add).toBe(3);

      const apply = tf.apply('Terraform');
      expect(apply.action).toBe('apply');
      expect(apply.status).toBe('success');
    });

    it('should sanitize secrets from logs', () => {
      const sec = new SecretsManager();
      sec.setSecret('DB_PASS', 'super-secret-password-123');

      const rawLog = 'Connecting with password: super-secret-password-123 at localhost';
      const cleanLog = sec.sanitizeLog(rawLog);

      expect(cleanLog).not.toContain('super-secret-password-123');
      expect(cleanLog).toContain('[REDACTED_SECRET]');
    });

    it('should execute security scans (SAST/DAST/SCA)', () => {
      const scanner = new SecurityScanner();
      const vulns = scanner.runScan();
      expect(vulns.length).toBeGreaterThan(0);
      expect(vulns[0].severity).toBeDefined();
    });
  });

  describe('AI Operations (AIOps) Engine', () => {
    it('should query real-time monitoring metrics', () => {
      const mon = new MonitoringManager();
      const metrics = mon.getLatestMetrics();
      expect(metrics.cpuUsage).toBeGreaterThan(0);
      expect(metrics.memoryUsage).toBeGreaterThan(0);
      expect(metrics.dbLatencyMs).toBeGreaterThan(0);
    });

    it('should detect statistical metric anomalies', () => {
      const detector = new AnomalyDetector();
      const history = [10, 12, 11, 10, 13, 11, 12];
      const normal = detector.analyzeMetric('cpu', 12, history);
      expect(normal.isAnomaly).toBe(false);

      const spike = detector.analyzeMetric('cpu', 95, history);
      expect(spike.isAnomaly).toBe(true);
      expect(spike.zScore).toBeGreaterThan(2.5);
    });

    it('should record incidents and track root cause analysis', () => {
      const incMgr = new IncidentManager();
      const inc = incMgr.createIncident('High DB Latency Spike', 'P1', 'Unindexed query on massive table');
      expect(inc.id).toBeDefined();
      expect(inc.severity).toBe('P1');
      expect(incMgr.getIncidents().length).toBe(1);
    });

    it('should predict capacity exhaustion and recommend scaling', () => {
      const pred = new PredictionEngine();
      const res = pred.predictCapacity('Memory', 85, 5); // 85% used, 5%/day growth -> 3 days left
      expect(res.daysRemainingUntilThreshold).toBe(3);
      expect(res.recommendedScaling).toContain('Scale up');
    });

    it('should generate infrastructure cost-optimization recommendations', () => {
      const opt = new OptimizationEngine();
      const recs = opt.getRecommendations();
      expect(recs.length).toBeGreaterThan(0);
      expect(recs[0].estimatedMonthlySavingsUsd).toBeGreaterThan(0);
    });
  });

});
