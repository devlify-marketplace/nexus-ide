/**
 * @nexus/plugins — SDK: AI API
 *
 * Allows plugins to register AI tools, agents, prompt templates,
 * extend AI memory, and integrate external AI services.
 */

import type { PermissionEngine } from '../permissions/permission-engine';

export interface IAITool {
  name: string;
  description: string;
  parameters: Record<string, { type: string; description: string; required?: boolean }>;
  execute(params: Record<string, unknown>): Promise<unknown>;
}

export interface IAIPromptTemplate {
  id: string;
  name: string;
  description: string;
  template: string;
  variables?: string[];
  category?: string;
}

export interface IAIMemoryEntry {
  key: string;
  value: string;
  tags?: string[];
  ttl?: number;
}

export interface IAIAgentRegistration {
  id: string;
  name: string;
  description: string;
  skills: string[];
  systemPrompt: string;
  execute(task: string, context: Record<string, unknown>): Promise<string>;
}

export interface IAIAPI {
  /** Register a tool available to all AI agents. */
  registerTool(tool: IAITool): () => void;
  /** Register a prompt template for the prompt palette. */
  registerPromptTemplate(template: IAIPromptTemplate): () => void;
  /** Register a custom AI agent in the multi-agent system. */
  registerAgent(agent: IAIAgentRegistration): () => void;
  /** Write a value to AI long-term memory. */
  writeMemory(entry: IAIMemoryEntry): Promise<void>;
  /** Read a value from AI long-term memory. */
  readMemory(key: string): Promise<string | undefined>;
  /** Send a prompt to the active AI model. */
  prompt(system: string, user: string): Promise<string>;
}

export class AIAPIImpl implements IAIAPI {
  private readonly _pluginId: string;
  private readonly _permissions: PermissionEngine;
  private readonly _tools: Map<string, IAITool> = new Map();
  private readonly _templates: Map<string, IAIPromptTemplate> = new Map();
  private readonly _agents: Map<string, IAIAgentRegistration> = new Map();
  private readonly _memory: Map<string, string> = new Map();

  constructor(pluginId: string, permissions: PermissionEngine) {
    this._pluginId = pluginId;
    this._permissions = permissions;
  }

  private _guard(perm: 'ai.tools' | 'ai.agents' | 'ai.memory' | 'ai.prompt' | 'ai.models'): void {
    if (!this._permissions.check(this._pluginId, perm)) {
      throw new Error(`Plugin '${this._pluginId}' lacks permission: ${perm}`);
    }
  }

  registerTool(tool: IAITool): () => void {
    this._guard('ai.tools');
    this._tools.set(tool.name, tool);
    return () => { this._tools.delete(tool.name); };
  }

  registerPromptTemplate(template: IAIPromptTemplate): () => void {
    this._guard('ai.tools');
    this._templates.set(template.id, template);
    return () => { this._templates.delete(template.id); };
  }

  registerAgent(agent: IAIAgentRegistration): () => void {
    this._guard('ai.agents');
    this._agents.set(agent.id, agent);
    return () => { this._agents.delete(agent.id); };
  }

  async writeMemory(entry: IAIMemoryEntry): Promise<void> {
    this._guard('ai.memory');
    this._memory.set(entry.key, entry.value);
  }

  async readMemory(key: string): Promise<string | undefined> {
    this._guard('ai.memory');
    return this._memory.get(key);
  }

  async prompt(_system: string, _user: string): Promise<string> {
    this._guard('ai.prompt');
    // Delegates to the host AI service at runtime
    return '[AI response placeholder]';
  }

  /** Expose registered tools (used by the runtime to inject into agent registry) */
  getTools(): IAITool[] { return [...this._tools.values()]; }
  getTemplates(): IAIPromptTemplate[] { return [...this._templates.values()]; }
  getAgents(): IAIAgentRegistration[] { return [...this._agents.values()]; }
}
