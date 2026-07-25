import { MasterOrchestrator } from '../packages/ai/src/orchestrator/master-orchestrator';
import { AgentRegistry } from '../packages/ai/src/registry/agent-registry';
import { AgentPlannerService } from '../packages/ai/src/planner/agent-planner-service';
import { OrchestratedTask, AgentRole, AgentDefinition } from '../packages/ai/src/types/agent-types';

describe('Phase 11: Multi-Agent System', () => {
  describe('AgentRegistry', () => {
    let registry: AgentRegistry;

    beforeEach(() => {
      registry = new AgentRegistry();
    });

    it('should register default agents correctly', () => {
      const agents = registry.list(true);
      expect(agents.length).toBeGreaterThan(10);
      expect(agents.find(a => a.role === 'architect')).toBeDefined();
      expect(agents.find(a => a.role === 'frontend')).toBeDefined();
      expect(agents.find(a => a.role === 'backend')).toBeDefined();
    });

    it('should allow enabling and disabling agents', () => {
      const architect = registry.list(true).find(a => a.role === 'architect')!;
      expect(architect.enabled).toBe(true);

      registry.disable(architect.id);
      expect(registry.get(architect.id).enabled).toBe(false);
      expect(registry.list(true).find(a => a.role === 'architect')).toBeUndefined();

      registry.enable(architect.id);
      expect(registry.get(architect.id).enabled).toBe(true);
    });

    it('should correctly select an agent for a task', () => {
      const task: OrchestratedTask = {
        id: 'task-1',
        description: 'Create the PostgreSQL schema for the new application',
        assignedAgentId: '',
        dependsOn: [],
        status: 'pending'
      };

      const selected = registry.selectForTask(task);
      expect(selected.role).toBe('database');
    });
  });

  describe('AgentPlannerService', () => {
    let registry: AgentRegistry;
    let planner: AgentPlannerService;

    beforeEach(() => {
      registry = new AgentRegistry();
      planner = new AgentPlannerService(registry);
    });

    it('should decompose a user prompt into tasks with agent assignments', () => {
      // Planner decomposes on periods
      const plan = planner.createPlan('req-1', 'Build a React frontend. Build a PostgreSQL schema.');
      expect(plan.requestId).toBe('req-1');
      expect(plan.tasks.length).toBe(2);
      
      const roles = plan.tasks.map(t => registry.get(t.assignedAgentId).role);
      expect(roles).toContain('frontend');
      expect(roles).toContain('database');
    });
  });

  describe('MasterOrchestrator', () => {
    let orchestrator: MasterOrchestrator;

    beforeEach(() => {
      orchestrator = new MasterOrchestrator();
    });

    it('should instantiate all underlying services correctly', () => {
      expect(orchestrator.registry).toBeDefined();
      expect(orchestrator.monitor).toBeDefined();
      expect(orchestrator.comms).toBeDefined();
      expect(orchestrator.analytics).toBeDefined();
    });

    it('should successfully execute a simple orchestration request', async () => {
      const result = await orchestrator.handle('Create a React component.');
      expect(result.requestId).toBeDefined();
      expect(result.plan).toBeDefined();
      expect(result.taskResults).toBeDefined();
      expect(result.mergedContent).toContain('Frontend Engineer');
    });
  });
});
