/**
 * @nexus/debugger — VariableService
 * Fetches variable scopes and values from an active DebugSession via DAP.
 */

import { Variable } from '../models/debugger';
import { DebugService } from '../services/debug-service';

export interface VariableScope {
  name: string;
  variablesReference: number;
  variables: VariableNode[];
}

export interface VariableNode extends Variable {
  children?: VariableNode[];
  expanded?: boolean;
}

export class VariableService {
  private readonly _debug: DebugService;
  private readonly _cache: Map<number, VariableNode[]> = new Map();

  constructor(debugService: DebugService) {
    this._debug = debugService;
    this._debug.on('session:event', (_id: string, evt: any) => {
      if (evt?.event === 'stopped') this._cache.clear();
    });
  }

  async getScopes(sessionId: string, frameId: number): Promise<VariableScope[]> {
    const session = this._getSession(sessionId);
    const response = await (session as any)._send({ command: 'scopes', arguments: { frameId } });
    const rawScopes: Array<{ name: string; variablesReference: number }> =
      response?.body?.scopes ?? [];
    return Promise.all(
      rawScopes.map(async (s) => ({
        name: s.name,
        variablesReference: s.variablesReference,
        variables: await this._fetchVariables(sessionId, s.variablesReference),
      }))
    );
  }

  async expand(sessionId: string, node: VariableNode): Promise<VariableNode[]> {
    if (!node.variablesReference) return [];
    if (this._cache.has(node.variablesReference)) return this._cache.get(node.variablesReference)!;
    const children = await this._fetchVariables(sessionId, node.variablesReference);
    this._cache.set(node.variablesReference, children);
    return children;
  }

  async evaluate(
    sessionId: string,
    expression: string,
    frameId?: number,
    context: 'watch' | 'repl' | 'hover' = 'repl'
  ): Promise<VariableNode> {
    const session = this._getSession(sessionId);
    const response = await (session as any)._send({
      command: 'evaluate',
      arguments: { expression, frameId, context },
    });
    const r = response?.body ?? {};
    return { name: expression, value: String(r.result ?? 'undefined'), type: r.type, variablesReference: r.variablesReference ?? 0 };
  }

  invalidateCache(): void { this._cache.clear(); }

  private async _fetchVariables(sessionId: string, ref: number): Promise<VariableNode[]> {
    if (ref === 0) return [];
    if (this._cache.has(ref)) return this._cache.get(ref)!;
    const session = this._getSession(sessionId);
    const response = await (session as any)._send({ command: 'variables', arguments: { variablesReference: ref } });
    const rawVars: Array<{ name: string; value: string; type?: string; variablesReference?: number }> =
      response?.body?.variables ?? [];
    const nodes: VariableNode[] = rawVars.map((v) => ({
      name: v.name, value: v.value, type: v.type, variablesReference: v.variablesReference ?? 0,
    }));
    this._cache.set(ref, nodes);
    return nodes;
  }

  private _getSession(sessionId: string): any {
    const sessions: Map<string, any> = (this._debug as any)._sessions;
    const session = sessions?.get(sessionId);
    if (!session) throw new Error(`Debug session "${sessionId}" not found`);
    return session;
  }
}
