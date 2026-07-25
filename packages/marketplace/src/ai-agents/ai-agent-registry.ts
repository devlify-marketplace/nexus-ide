/**
 * @nexus/marketplace — AI Agent Registry
 */

export interface AiAgentDescriptor {
  id: string;
  name: string;
  declaredPermissions: string[];
  capabilityCategory: 'coding' | 'security' | 'devops' | 'qa';
}

export class AiAgentRegistry {
  private _agents = new Map<string, AiAgentDescriptor>();

  registerAgent(descriptor: AiAgentDescriptor): AiAgentDescriptor {
    this._agents.set(descriptor.id, descriptor);
    return descriptor;
  }

  validatePermissions(agentId: string, requiredPermission: string): boolean {
    const agent = this._agents.get(agentId);
    return agent ? agent.declaredPermissions.includes(requiredPermission) : false;
  }
}
