/**
 * @nexus/lsp — Models
 *
 * Shared types and interfaces for the Language Intelligence System.
 */

// ─── Language Registration ────────────────────────────────────────────────────

export interface ILanguageDefinition {
  /** Unique identifier (e.g. "typescript", "python") */
  id: string;
  /** Human-readable name */
  name: string;
  /** File extensions including dot (e.g. [".ts", ".tsx"]) */
  extensions: string[];
  /** Optional MIME types */
  mimeTypes?: string[];
  /** Configuration passed to language server on init */
  configuration?: Record<string, unknown>;
  /** Language server executable or connection config */
  serverConfig?: ILanguageServerConfig;
}

export interface ILanguageServerConfig {
  /** Server transport type */
  transport: 'stdio' | 'socket' | 'pipe' | 'ipc';
  /** Command to start the server (for stdio) */
  command?: string;
  /** Arguments to pass to the command */
  args?: string[];
  /** Environment variables */
  env?: Record<string, string>;
  /** TCP socket host:port (for socket transport) */
  socket?: { host: string; port: number };
}

// ─── Server Lifecycle ─────────────────────────────────────────────────────────

export type LspServerState =
  | 'stopped'
  | 'starting'
  | 'running'
  | 'restarting'
  | 'error'
  | 'crashed';

export interface ILspServerStatus {
  languageId: string;
  state: LspServerState;
  pid?: number;
  startedAt?: number;
  restartCount: number;
  lastError?: string;
}

// ─── LSP Settings ────────────────────────────────────────────────────────────

export interface ILspSettings {
  enabled: boolean;
  /** Show diagnostics: 'all' | 'errors' | 'warnings' | 'off' */
  diagnosticsLevel: 'all' | 'errors' | 'warnings' | 'off';
  formatOnSave: boolean;
  autoImports: boolean;
  semanticHighlighting: boolean;
  hoverDelayMs: number;
  completionDelayMs: number;
  maxCompletionItems: number;
  /** Max time (ms) to wait for LSP response before giving up */
  requestTimeoutMs: number;
}

export const DEFAULT_LSP_SETTINGS: ILspSettings = {
  enabled: true,
  diagnosticsLevel: 'all',
  formatOnSave: false,
  autoImports: true,
  semanticHighlighting: true,
  hoverDelayMs: 300,
  completionDelayMs: 100,
  maxCompletionItems: 50,
  requestTimeoutMs: 5000,
};

// ─── Diagnostics ─────────────────────────────────────────────────────────────

export type DiagnosticSeverity = 'error' | 'warning' | 'information' | 'hint';

export interface IDiagnostic {
  uri: string;
  severity: DiagnosticSeverity;
  code?: string | number;
  source?: string;
  message: string;
  range: IRange;
  relatedInformation?: Array<{ uri: string; message: string; range: IRange }>;
}

// ─── Positions & Ranges ───────────────────────────────────────────────────────

export interface IPosition {
  /** 0-based line */
  line: number;
  /** 0-based character offset */
  character: number;
}

export interface IRange {
  start: IPosition;
  end: IPosition;
}

// ─── Completion ───────────────────────────────────────────────────────────────

export type CompletionItemKind =
  | 'Text' | 'Method' | 'Function' | 'Constructor' | 'Field' | 'Variable'
  | 'Class' | 'Interface' | 'Module' | 'Property' | 'Unit' | 'Value'
  | 'Enum' | 'Keyword' | 'Snippet' | 'Color' | 'File' | 'Reference'
  | 'Folder' | 'EnumMember' | 'Constant' | 'Struct' | 'Event' | 'Operator'
  | 'TypeParameter';

export interface ICompletionItem {
  label: string;
  kind?: CompletionItemKind;
  detail?: string;
  documentation?: string;
  sortText?: string;
  filterText?: string;
  insertText?: string;
  /** Additional edits applied on commit (e.g. auto-import) */
  additionalTextEdits?: ITextEdit[];
  data?: unknown;
}

export interface ITextEdit {
  range: IRange;
  newText: string;
}

// ─── Hover ────────────────────────────────────────────────────────────────────

export interface IHoverResult {
  contents: string | string[];
  range?: IRange;
}

// ─── Document Symbols ─────────────────────────────────────────────────────────

export type SymbolKind =
  | 'File' | 'Module' | 'Namespace' | 'Package' | 'Class' | 'Method'
  | 'Property' | 'Field' | 'Constructor' | 'Enum' | 'Interface' | 'Function'
  | 'Variable' | 'Constant' | 'String' | 'Number' | 'Boolean' | 'Array'
  | 'Object' | 'Key' | 'Null' | 'EnumMember' | 'Struct' | 'Event'
  | 'Operator' | 'TypeParameter';

export interface IDocumentSymbol {
  name: string;
  kind: SymbolKind;
  range: IRange;
  selectionRange: IRange;
  children?: IDocumentSymbol[];
}

export interface IWorkspaceSymbol {
  name: string;
  kind: SymbolKind;
  location: { uri: string; range: IRange };
  containerName?: string;
}

// ─── Location ─────────────────────────────────────────────────────────────────

export interface ILocation {
  uri: string;
  range: IRange;
}

// ─── Code Action ─────────────────────────────────────────────────────────────

export interface ICodeAction {
  title: string;
  kind?: string;
  diagnostics?: IDiagnostic[];
  edit?: IWorkspaceEdit;
  command?: ICommand;
  isPreferred?: boolean;
}

export interface IWorkspaceEdit {
  changes?: Record<string, ITextEdit[]>;
}

export interface ICommand {
  title: string;
  command: string;
  arguments?: unknown[];
}

// ─── Semantic Tokens ─────────────────────────────────────────────────────────

export interface ISemanticToken {
  line: number;
  startChar: number;
  length: number;
  tokenType: number;
  tokenModifiers: number;
}

// ─── Signature Help ───────────────────────────────────────────────────────────

export interface ISignatureHelp {
  signatures: ISignatureInformation[];
  activeSignature?: number;
  activeParameter?: number;
}

export interface ISignatureInformation {
  label: string;
  documentation?: string;
  parameters?: IParameterInformation[];
}

export interface IParameterInformation {
  label: string | [number, number];
  documentation?: string;
}

// ─── Rename ───────────────────────────────────────────────────────────────────

export interface IRenameResult {
  changes: Record<string, ITextEdit[]>;
}
