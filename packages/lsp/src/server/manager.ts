/**
 * @nexus/lsp — Language Server Manager
 *
 * Orchestrates the lifecycle of all language server processes:
 * starting, stopping, restarting, health monitoring, and error recovery.
 */

import { spawn } from 'child_process';
import type { ChildProcess } from 'child_process';
import { EventEmitter } from 'events';
import { JsonRpcTransport } from '../transport';
import { LanguageRegistry } from '../registry';
import type { ILspServerStatus, LspServerState, ILanguageServerConfig } from '../models';

// ─── LSP Initialize Params ───────────────────────────────────────────────────

const INITIALIZE_PARAMS = (rootUri: string) => ({
  processId: process.pid,
  clientInfo: { name: 'Nexus IDE', version: '1.0.0' },
  rootUri,
  capabilities: {
    textDocument: {
      synchronization: { dynamicRegistration: true, willSave: false, willSaveWaitUntil: false, didSave: true },
      completion: {
        dynamicRegistration: true,
        completionItem: {
          snippetSupport: true,
          documentationFormat: ['markdown', 'plaintext'],
          resolveSupport: { properties: ['documentation', 'detail', 'additionalTextEdits'] },
        },
      },
      hover: { dynamicRegistration: true, contentFormat: ['markdown', 'plaintext'] },
      signatureHelp: {
        dynamicRegistration: true,
        signatureInformation: {
          documentationFormat: ['markdown', 'plaintext'],
          parameterInformation: { labelOffsetSupport: true },
        },
      },
      definition: { dynamicRegistration: true, linkSupport: false },
      declaration: { dynamicRegistration: true },
      implementation: { dynamicRegistration: true },
      typeDefinition: { dynamicRegistration: true },
      references: { dynamicRegistration: true },
      documentHighlight: { dynamicRegistration: true },
      documentSymbol: {
        dynamicRegistration: true,
        hierarchicalDocumentSymbolSupport: true,
      },
      formatting: { dynamicRegistration: true },
      rangeFormatting: { dynamicRegistration: true },
      rename: { dynamicRegistration: true, prepareSupport: false },
      codeAction: {
        dynamicRegistration: true,
        codeActionLiteralSupport: {
          codeActionKind: {
            valueSet: [
              '', 'quickfix', 'refactor', 'refactor.extract',
              'refactor.inline', 'refactor.rewrite', 'source',
              'source.organizeImports',
            ],
          },
        },
      },
      publishDiagnostics: { relatedInformation: true, versionSupport: false },
      semanticTokens: {
        dynamicRegistration: true,
        tokenTypes: [
          'namespace', 'type', 'class', 'enum', 'interface', 'struct',
          'typeParameter', 'parameter', 'variable', 'property', 'enumMember',
          'event', 'function', 'method', 'macro', 'keyword', 'modifier',
          'comment', 'string', 'number', 'regexp', 'operator',
        ],
        tokenModifiers: [
          'declaration', 'definition', 'readonly', 'static', 'deprecated',
          'abstract', 'async', 'modification', 'documentation', 'defaultLibrary',
        ],
        formats: ['relative'],
        requests: { full: { delta: true }, range: true },
        multilineTokenSupport: false,
        overlappingTokenSupport: false,
      },
    },
    workspace: {
      applyEdit: true,
      workspaceEdit: { documentChanges: true },
      symbol: { dynamicRegistration: true },
      executeCommand: { dynamicRegistration: true },
    },
  },
  initializationOptions: null,
  trace: 'off' as const,
  workspaceFolders: [{ uri: rootUri, name: 'workspace' }],
});

// ─── Entry ────────────────────────────────────────────────────────────────────

interface ServerEntry {
  process: ChildProcess;
  transport: JsonRpcTransport;
  status: ILspServerStatus;
}

type ManagerEvents = {
  'server:started': string;   // languageId
  'server:stopped': string;
  'server:crashed': string;
  'server:error': { languageId: string; error: Error };
};

export class LanguageServerManager extends EventEmitter {
  private readonly _servers: Map<string, ServerEntry> = new Map();
  private _rootUri: string = '';

  constructor() { super(); }

  /** Set the workspace root URI. Must be called before starting servers. */
  public setRoot(rootUri: string): void {
    this._rootUri = rootUri;
  }

  /** Start the language server for the given language id. */
  public async start(languageId: string): Promise<JsonRpcTransport> {
    if (this._servers.has(languageId)) {
      const entry = this._servers.get(languageId)!;
      if (entry.status.state === 'running') return entry.transport;
    }

    const def = LanguageRegistry.get(languageId);
    if (!def?.serverConfig) {
      throw new Error(`No server configuration for language: ${languageId}`);
    }

    const entry = await this._spawn(languageId, def.serverConfig);
    this._servers.set(languageId, entry);
    this.emit('server:started', languageId);
    return entry.transport;
  }

  /** Stop the language server for the given language id. */
  public async stop(languageId: string): Promise<void> {
    const entry = this._servers.get(languageId);
    if (!entry) return;
    try {
      await entry.transport.request('shutdown');
      entry.transport.notify('exit');
    } catch { /* already dead */ }
    entry.transport.dispose();
    entry.status.state = 'stopped';
    this._servers.delete(languageId);
    this.emit('server:stopped', languageId);
  }

  /** Restart the language server for the given language id. */
  public async restart(languageId: string): Promise<JsonRpcTransport> {
    const entry = this._servers.get(languageId);
    const prevCount = entry?.status.restartCount ?? 0;
    await this.stop(languageId);
    const transport = await this.start(languageId);
    const newEntry = this._servers.get(languageId)!;
    newEntry.status.restartCount = prevCount + 1;
    return transport;
  }

  /** Get the transport for a running server, or undefined if not running. */
  public getTransport(languageId: string): JsonRpcTransport | undefined {
    const entry = this._servers.get(languageId);
    return entry?.status.state === 'running' ? entry.transport : undefined;
  }

  /** Return status snapshot for a given language id. */
  public getStatus(languageId: string): ILspServerStatus | undefined {
    return this._servers.get(languageId)?.status;
  }

  /** Return statuses for all managed servers. */
  public getAllStatuses(): ILspServerStatus[] {
    return Array.from(this._servers.values()).map((e) => ({ ...e.status }));
  }

  /** Stop all servers on dispose. */
  public async dispose(): Promise<void> {
    const ids = Array.from(this._servers.keys());
    await Promise.allSettled(ids.map((id) => this.stop(id)));
  }

  // ─── Private ──────────────────────────────────────────────────────────────

  private async _spawn(languageId: string, config: ILanguageServerConfig): Promise<ServerEntry> {
    if (config.transport !== 'stdio' || !config.command) {
      throw new Error(`Only stdio transport is supported (language: ${languageId})`);
    }

    const status: ILspServerStatus = {
      languageId,
      state: 'starting',
      restartCount: 0,
    };

    const proc = spawn(config.command, config.args ?? [], {
      env: { ...process.env, ...config.env },
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    status.pid = proc.pid;

    const transport = new JsonRpcTransport(proc);

    // Handle unexpected crashes
    transport.on('exit', (code: number | null) => {
      const existing = this._servers.get(languageId);
      if (!existing) return;
      existing.status.state = code === 0 ? 'stopped' : 'crashed';
      if (code !== 0) {
        existing.status.lastError = `Exited with code ${code}`;
        this.emit('server:crashed', languageId);
      }
    });

    transport.on('error', (err: Error) => {
      this.emit('server:error', { languageId, error: err });
    });

    // Initialize the LSP server
    try {
      await transport.request('initialize', INITIALIZE_PARAMS(this._rootUri || 'file:///'));
      transport.notify('initialized', {});
      status.state = 'running';
      status.startedAt = Date.now();
    } catch (err) {
      status.state = 'error';
      status.lastError = String(err);
      transport.dispose();
      throw err;
    }

    return { process: proc, transport, status };
  }
}
