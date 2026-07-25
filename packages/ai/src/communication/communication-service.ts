// packages/agents/src/communication/communication-service.ts
import { EventEmitter } from 'events';
import { Logger } from '../utils/logger';
import { AgentMessage } from '../types/agent-types';

/**
 * CommunicationService – manages agent-to-agent and broadcast messaging.
 * Backed by an in-process EventEmitter. In production this would be
 * backed by Redis pub/sub or gRPC channels.
 */
export class CommunicationService extends EventEmitter {
  private readonly history: AgentMessage[] = [];

  constructor() {
    super();
    Logger.info('CommunicationService initialized');
  }

  /** Send a message from one agent to another */
  send(message: AgentMessage): void {
    this.history.push(message);
    Logger.debug('Message sent', { from: message.fromAgentId, to: message.toAgentId, type: message.type });
    this.emit(`message:${message.toAgentId}`, message);
    this.emit('message:all', message);
  }

  /** Broadcast a message to all agents */
  broadcast(fromAgentId: string, content: string): void {
    const msg: AgentMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      fromAgentId,
      toAgentId: 'broadcast',
      content,
      timestamp: new Date(),
      type: 'broadcast',
    };
    this.history.push(msg);
    Logger.debug('Broadcast', { from: fromAgentId });
    this.emit('message:all', msg);
  }

  /** Get all messages for a given agent */
  getMessagesFor(agentId: string): AgentMessage[] {
    return this.history.filter(m => m.toAgentId === agentId || m.toAgentId === 'broadcast');
  }

  /** Full message history */
  getHistory(): AgentMessage[] {
    return [...this.history];
  }
}
