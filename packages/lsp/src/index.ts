/**
 * @nexus/lsp — Public API
 */

// Models & Settings
export * from './models';

// Registry
export { LanguageRegistry } from './registry';

// Transport
export { JsonRpcTransport } from './transport';
export type { JsonRpcRequest, JsonRpcNotification, JsonRpcResponse, JsonRpcMessage } from './transport';

// Protocol Helpers
export * from './protocol';

// Server Manager
export { LanguageServerManager } from './server/manager';

// LSP Client
export { LspClient } from './client';

// Intelligence Subsystems
export { DiagnosticsService } from './diagnostics';
export { SymbolService } from './symbols';
export { SemanticTokenService } from './semantic';
export type { IDecodedToken } from './semantic';
export { IndexingService } from './indexing';

// Services (Master Facade + Settings)
export { LspService } from './services/lsp-service';
export { LspSettingsService } from './services/settings';

// Utilities
export {
  debounce,
  pathToUri,
  uriToPath,
  rangesEqual,
  positionInRange,
  monacoPositionToLsp,
  lspPositionToMonaco,
  lspRangeToMonaco,
} from './utils';
