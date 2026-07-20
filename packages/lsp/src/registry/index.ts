/**
 * @nexus/lsp — Language Registry
 *
 * Central registry for all supported languages. Dynamically register
 * new languages at runtime without modifying core engine code.
 */

import { ILanguageDefinition } from '../models';

export class LanguageRegistry {
  private static readonly _registry: Map<string, ILanguageDefinition> = new Map();

  /** Register a language definition. Idempotent — overwrites on duplicate id. */
  public static register(def: ILanguageDefinition): void {
    LanguageRegistry._registry.set(def.id, def);
  }

  /** Return a definition by language id, or undefined. */
  public static get(id: string): ILanguageDefinition | undefined {
    return LanguageRegistry._registry.get(id);
  }

  /** Return a definition by file URI extension, or undefined. */
  public static getByUri(uri: string): ILanguageDefinition | undefined {
    const ext = '.' + uri.split('.').pop()!.toLowerCase();
    for (const def of LanguageRegistry._registry.values()) {
      if (def.extensions.includes(ext)) return def;
    }
    return undefined;
  }

  /** Returns all registered language ids. */
  public static getAll(): ILanguageDefinition[] {
    return Array.from(LanguageRegistry._registry.values());
  }

  /** Returns true if a language id is registered. */
  public static has(id: string): boolean {
    return LanguageRegistry._registry.has(id);
  }

  /** Removes a language definition by id. */
  public static unregister(id: string): boolean {
    return LanguageRegistry._registry.delete(id);
  }

  /** Clears all registrations (primarily for testing). */
  public static clear(): void {
    LanguageRegistry._registry.clear();
  }
}

// ─── Built-In Language Registrations ─────────────────────────────────────────

LanguageRegistry.register({
  id: 'typescript',
  name: 'TypeScript',
  extensions: ['.ts', '.tsx', '.mts', '.cts'],
  mimeTypes: ['application/typescript'],
  serverConfig: {
    transport: 'stdio',
    command: 'typescript-language-server',
    args: ['--stdio'],
  },
});

LanguageRegistry.register({
  id: 'javascript',
  name: 'JavaScript',
  extensions: ['.js', '.jsx', '.mjs', '.cjs'],
  mimeTypes: ['application/javascript'],
  serverConfig: {
    transport: 'stdio',
    command: 'typescript-language-server',
    args: ['--stdio'],
  },
});

LanguageRegistry.register({
  id: 'json',
  name: 'JSON',
  extensions: ['.json', '.jsonc'],
  mimeTypes: ['application/json'],
  serverConfig: {
    transport: 'stdio',
    command: 'vscode-json-languageserver',
    args: ['--stdio'],
  },
});

LanguageRegistry.register({
  id: 'html',
  name: 'HTML',
  extensions: ['.html', '.htm'],
  mimeTypes: ['text/html'],
  serverConfig: {
    transport: 'stdio',
    command: 'vscode-html-languageserver',
    args: ['--stdio'],
  },
});

LanguageRegistry.register({
  id: 'css',
  name: 'CSS',
  extensions: ['.css'],
  mimeTypes: ['text/css'],
  serverConfig: {
    transport: 'stdio',
    command: 'vscode-css-languageserver',
    args: ['--stdio'],
  },
});

LanguageRegistry.register({
  id: 'scss',
  name: 'SCSS',
  extensions: ['.scss', '.sass'],
  serverConfig: {
    transport: 'stdio',
    command: 'vscode-css-languageserver',
    args: ['--stdio'],
  },
});

LanguageRegistry.register({
  id: 'markdown',
  name: 'Markdown',
  extensions: ['.md', '.mdx', '.markdown'],
  mimeTypes: ['text/markdown'],
});

// ─── Future Language Stubs (prepared, server configs can be added later) ──────

for (const lang of [
  { id: 'python', name: 'Python', extensions: ['.py', '.pyw'] },
  { id: 'c', name: 'C', extensions: ['.c', '.h'] },
  { id: 'cpp', name: 'C++', extensions: ['.cpp', '.cc', '.cxx', '.hpp', '.hxx'] },
  { id: 'rust', name: 'Rust', extensions: ['.rs'] },
  { id: 'go', name: 'Go', extensions: ['.go'] },
  { id: 'java', name: 'Java', extensions: ['.java'] },
  { id: 'kotlin', name: 'Kotlin', extensions: ['.kt', '.kts'] },
  { id: 'swift', name: 'Swift', extensions: ['.swift'] },
  { id: 'php', name: 'PHP', extensions: ['.php'] },
  { id: 'dart', name: 'Dart', extensions: ['.dart'] },
  { id: 'csharp', name: 'C#', extensions: ['.cs'] },
  { id: 'sql', name: 'SQL', extensions: ['.sql'] },
]) {
  LanguageRegistry.register(lang);
}
