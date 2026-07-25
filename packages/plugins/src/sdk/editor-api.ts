/**
 * @nexus/plugins — SDK: Editor API
 *
 * Provides plugin access to editor state, decorations, completions, commands, etc.
 */

import type { PermissionEngine } from '../permissions/permission-engine';

export interface IPosition { line: number; character: number; }
export interface IRange { start: IPosition; end: IPosition; }
export interface ITextEdit { range: IRange; newText: string; }

export interface IEditorDecoration {
  id: string;
  range: IRange;
  hoverMessage?: string;
  /** CSS class or inline style applied in the renderer. */
  className?: string;
  glyphMarginIcon?: string;
}

export interface ICompletionItem {
  label: string;
  kind: 'text' | 'method' | 'function' | 'constructor' | 'field' | 'variable' |
        'class' | 'interface' | 'module' | 'property' | 'unit' | 'value' |
        'enum' | 'keyword' | 'snippet' | 'color' | 'file' | 'reference' | 'folder';
  detail?: string;
  documentation?: string;
  insertText?: string;
  sortText?: string;
}

export interface IDiagnostic {
  range: IRange;
  message: string;
  severity: 'error' | 'warning' | 'information' | 'hint';
  code?: string | number;
  source?: string;
}

export interface IEditorAPI {
  /** Get the URI of the active editor document. */
  getActiveDocumentUri(): string | undefined;
  /** Get the language ID of the active document. */
  getActiveLanguageId(): string | undefined;
  /** Apply text edits to a document. */
  applyEdits(uri: string, edits: ITextEdit[]): Promise<boolean>;
  /** Register a completion provider. Returns a dispose function. */
  registerCompletionProvider(
    languageId: string,
    provider: (uri: string, position: IPosition) => ICompletionItem[] | Promise<ICompletionItem[]>
  ): () => void;
  /** Register a document formatter. Returns a dispose function. */
  registerFormatter(
    languageId: string,
    formatter: (uri: string) => ITextEdit[] | Promise<ITextEdit[]>
  ): () => void;
  /** Set diagnostics for a document. */
  setDiagnostics(uri: string, diagnostics: IDiagnostic[]): void;
  /** Add decorations to an editor document. */
  addDecorations(uri: string, decorations: IEditorDecoration[]): void;
  /** Clear decorations added by this plugin. */
  clearDecorations(uri: string): void;
}

export class EditorAPIImpl implements IEditorAPI {
  private readonly _pluginId: string;
  private readonly _permissions: PermissionEngine;
  private readonly _completionProviders: Map<string, ((uri: string, pos: IPosition) => ICompletionItem[] | Promise<ICompletionItem[]>)[]> = new Map();
  private readonly _formatters: Map<string, ((uri: string) => ITextEdit[] | Promise<ITextEdit[]>)[]> = new Map();

  constructor(pluginId: string, permissions: PermissionEngine) {
    this._pluginId = pluginId;
    this._permissions = permissions;
  }

  private _guard(perm: 'editor.commands' | 'editor.completions' | 'editor.decorations' | 'editor.diagnostics' | 'editor.format'): void {
    if (!this._permissions.check(this._pluginId, perm)) {
      throw new Error(`Plugin '${this._pluginId}' lacks permission: ${perm}`);
    }
  }

  getActiveDocumentUri(): string | undefined {
    return undefined; // Resolved by renderer bridge at runtime
  }

  getActiveLanguageId(): string | undefined {
    return undefined;
  }

  async applyEdits(_uri: string, _edits: ITextEdit[]): Promise<boolean> {
    this._guard('editor.commands');
    return true;
  }

  registerCompletionProvider(
    languageId: string,
    provider: (uri: string, pos: IPosition) => ICompletionItem[] | Promise<ICompletionItem[]>
  ): () => void {
    this._guard('editor.completions');
    const list = this._completionProviders.get(languageId) ?? [];
    list.push(provider);
    this._completionProviders.set(languageId, list);
    return () => {
      const current = this._completionProviders.get(languageId) ?? [];
      this._completionProviders.set(languageId, current.filter(p => p !== provider));
    };
  }

  registerFormatter(
    languageId: string,
    formatter: (uri: string) => ITextEdit[] | Promise<ITextEdit[]>
  ): () => void {
    this._guard('editor.format');
    const list = this._formatters.get(languageId) ?? [];
    list.push(formatter);
    this._formatters.set(languageId, list);
    return () => {
      const current = this._formatters.get(languageId) ?? [];
      this._formatters.set(languageId, current.filter(f => f !== formatter));
    };
  }

  setDiagnostics(_uri: string, _diagnostics: IDiagnostic[]): void {
    this._guard('editor.diagnostics');
  }

  addDecorations(_uri: string, _decorations: IEditorDecoration[]): void {
    this._guard('editor.decorations');
  }

  clearDecorations(_uri: string): void {
    this._guard('editor.decorations');
  }
}
