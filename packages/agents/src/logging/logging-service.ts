/**
 * @nexus/agents — LoggingService
 * Append-only audit log for agent lifecycle events.
 * Writes structured JSON entries and supports querying by agent / task / time range.
 */

import { Logger } from '../utils/logger';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export type AgentEventKind =
  | 'agent:registered'
  | 'agent:enabled'
  | 'agent:disabled'
  | 'task:queued'
  | 'task:started'
  | 'task:completed'
  | 'task:failed'
  | 'collaboration:formed'
  | 'collaboration:resolved'
  | 'security:violation'
  | 'orchestrator:plan'
  | 'orchestrator:result';

export interface AgentLogEntry {
  id: string;
  timestamp: Date;
  level: LogLevel;
  event: AgentEventKind;
  agentId?: string;
  taskId?: string;
  sessionId?: string;
  durationMs?: number;
  metadata?: Record<string, any>;
  message: string;
}

export interface LogQuery {
  agentId?: string;
  taskId?: string;
  event?: AgentEventKind;
  level?: LogLevel;
  since?: Date;
  until?: Date;
  limit?: number;
}

export class LoggingService {
  private readonly _entries: AgentLogEntry[] = [];
  private _seq = 0;

  constructor() {
    Logger.info('LoggingService initialized');
  }

  // ─── Write ──────────────────────────────────────────────────────────────────

  log(
    level: LogLevel,
    event: AgentEventKind,
    message: string,
    meta: Omit<AgentLogEntry, 'id' | 'timestamp' | 'level' | 'event' | 'message'> = {}
  ): AgentLogEntry {
    const entry: AgentLogEntry = {
      id: `log-${Date.now()}-${++this._seq}`,
      timestamp: new Date(),
      level,
      event,
      message,
      ...meta,
    };
    this._entries.push(entry);

    // Mirror to the shared Logger at the appropriate level
    const ctx = { event, agentId: entry.agentId, taskId: entry.taskId, ...entry.metadata };
    switch (level) {
      case 'debug': Logger.debug(message, ctx); break;
      case 'info':  Logger.info(message, ctx);  break;
      case 'warn':  Logger.warn(message, ctx);  break;
      case 'error': Logger.error(message, ctx); break;
    }

    return entry;
  }

  info (event: AgentEventKind, message: string, meta?: Omit<AgentLogEntry, 'id' | 'timestamp' | 'level' | 'event' | 'message'>): AgentLogEntry {
    return this.log('info', event, message, meta);
  }
  warn (event: AgentEventKind, message: string, meta?: Omit<AgentLogEntry, 'id' | 'timestamp' | 'level' | 'event' | 'message'>): AgentLogEntry {
    return this.log('warn', event, message, meta);
  }
  error(event: AgentEventKind, message: string, meta?: Omit<AgentLogEntry, 'id' | 'timestamp' | 'level' | 'event' | 'message'>): AgentLogEntry {
    return this.log('error', event, message, meta);
  }
  debug(event: AgentEventKind, message: string, meta?: Omit<AgentLogEntry, 'id' | 'timestamp' | 'level' | 'event' | 'message'>): AgentLogEntry {
    return this.log('debug', event, message, meta);
  }

  // ─── Query ──────────────────────────────────────────────────────────────────

  query(q: LogQuery = {}): AgentLogEntry[] {
    let results = this._entries as AgentLogEntry[];
    if (q.agentId) results = results.filter((e) => e.agentId === q.agentId);
    if (q.taskId)  results = results.filter((e) => e.taskId  === q.taskId);
    if (q.event)   results = results.filter((e) => e.event   === q.event);
    if (q.level)   results = results.filter((e) => e.level   === q.level);
    if (q.since)   results = results.filter((e) => e.timestamp >= q.since!);
    if (q.until)   results = results.filter((e) => e.timestamp <= q.until!);
    if (q.limit)   results = results.slice(-q.limit);
    return results;
  }

  /** Return all entries for a specific agent, newest first. */
  forAgent(agentId: string, limit = 100): AgentLogEntry[] {
    return this.query({ agentId, limit });
  }

  /** Return all entries for a specific task. */
  forTask(taskId: string): AgentLogEntry[] {
    return this.query({ taskId });
  }

  /** Return recent entries across all agents. */
  recent(limit = 50): AgentLogEntry[] {
    return this._entries.slice(-limit);
  }

  /** Total number of log entries. */
  get size(): number { return this._entries.length; }

  /** Export all entries as newline-delimited JSON (NDJSON). */
  toNDJSON(): string {
    return this._entries.map((e) => JSON.stringify(e)).join('\n');
  }
}
