// packages/agents/src/registry/agent-registry.ts
import { Logger } from '../utils/logger';
import {
  AgentDefinition,
  AgentRole,
  AgentMetrics,
  OrchestratedTask,
} from '../types/agent-types';

/**
 * AgentRegistry – dynamic catalogue of all registered AI engineering agents.
 * Agents can be registered at startup or at runtime (e.g., from plugins).
 */
export class AgentRegistry {
  private readonly agents: Map<string, AgentDefinition> = new Map();

  constructor() {
    this.registerDefaults();
    Logger.info('AgentRegistry initialized', { count: this.agents.size });
  }

  // ─── Public API ────────────────────────────────────────────────────────────

  register(agent: AgentDefinition): void {
    if (this.agents.has(agent.id)) {
      Logger.warn('Agent already registered, overwriting', { id: agent.id });
    }
    this.agents.set(agent.id, agent);
    Logger.info('Agent registered', { id: agent.id, role: agent.role });
  }

  unregister(agentId: string): void {
    if (this.agents.delete(agentId)) {
      Logger.info('Agent unregistered', { id: agentId });
    }
  }

  enable(agentId: string): void {
    const agent = this.get(agentId);
    agent.enabled = true;
  }

  disable(agentId: string): void {
    const agent = this.get(agentId);
    agent.enabled = false;
  }

  get(agentId: string): AgentDefinition {
    const a = this.agents.get(agentId);
    if (!a) throw new Error(`Agent not found: ${agentId}`);
    return a;
  }

  list(enabledOnly = true): AgentDefinition[] {
    const all = [...this.agents.values()];
    return enabledOnly ? all.filter(a => a.enabled) : all;
  }

  /** Select the best enabled agent for a given task */
  selectForTask(task: OrchestratedTask): AgentDefinition {
    const enabled = this.list(true);
    if (!enabled.length) throw new Error('No enabled agents available');

    // Naive: pick lowest-priority number (highest priority) that has a matching skill keyword
    const words = task.description.toLowerCase().split(/\s+/);
    const scored = enabled.map(a => {
      const skillMatch = a.skills.some(s => words.includes(s.toLowerCase()));
      return { agent: a, score: skillMatch ? a.priority : 100 };
    });
    scored.sort((a, b) => a.score - b.score);
    return scored[0].agent;
  }

  // ─── Defaults ──────────────────────────────────────────────────────────────

  private registerDefaults(): void {
    const defaults: Array<[AgentRole, string, string[]]> = [
      ['architect',      'Principal Architect',    ['architecture', 'design', 'patterns', 'scalability', 'planning']],
      ['frontend',       'Frontend Engineer',       ['react', 'ui', 'css', 'accessibility', 'flutter']],
      ['backend',        'Backend Engineer',        ['api', 'authentication', 'database', 'microservices', 'services']],
      ['mobile',         'Mobile Engineer',         ['android', 'ios', 'flutter', 'mobile']],
      ['database',       'Database Engineer',       ['postgresql', 'mysql', 'sqlite', 'mongodb', 'query']],
      ['devops',         'DevOps Engineer',         ['docker', 'kubernetes', 'cicd', 'infrastructure', 'monitoring']],
      ['security',       'Security Engineer',       ['security', 'vulnerability', 'secrets', 'audit', 'dependency']],
      ['testing',        'QA Engineer',             ['test', 'testing', 'e2e', 'unit', 'integration', 'regression']],
      ['documentation',  'Documentation Engineer',  ['docs', 'documentation', 'readme', 'api', 'guide']],
      ['ai',             'AI Engineer',             ['prompt', 'ai', 'model', 'agent', 'llm']],
      ['cloud',          'Cloud Engineer',          ['cloud', 'aws', 'azure', 'gcp', 'deployment', 'storage']],
      ['performance',    'Performance Engineer',    ['performance', 'memory', 'cpu', 'profiling', 'optimization']],
      ['accessibility',  'Accessibility Engineer',  ['accessibility', 'a11y', 'wcag', 'aria']],
      ['api',            'API Engineer',            ['rest', 'graphql', 'grpc', 'openapi', 'swagger']],
      ['ux',             'UX Engineer',             ['ux', 'experience', 'workflow', 'interface', 'usability']],
      ['research',       'Research Engineer',       ['research', 'analysis', 'comparison', 'evaluation']],
      ['reviewer',       'Code Reviewer',           ['review', 'quality', 'linting', 'static', 'best-practices']],
      ['planner',        'Planning Engineer',       ['plan', 'roadmap', 'estimate', 'breakdown']],
      ['release',        'Release Engineer',        ['release', 'package', 'version', 'distribution', 'changelog']],
    ];

    const defaultMetrics: AgentMetrics = {
      tasksCompleted: 0,
      tasksFailed: 0,
      averageLatencyMs: 0,
    };

    defaults.forEach(([role, name, skills], idx) => {
      this.register({
        id: `agent-${role}`,
        name,
        role,
        description: `Specialized ${name} for the Nexus multi-agent system`,
        skills,
        capabilities: skills.map(s => ({ key: s, description: s })),
        supportedLanguages: ['TypeScript', 'JavaScript', 'Python'],
        tools: ['readFile', 'writeFile', 'runCommand', 'searchFiles'],
        priority: idx + 1,
        enabled: true,
        metrics: { ...defaultMetrics },
      });
    });
  }
}
