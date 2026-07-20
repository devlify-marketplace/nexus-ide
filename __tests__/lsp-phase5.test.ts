/**
 * @nexus/lsp — Phase 5 Language Intelligence Test Suite
 *
 * Tests cover: Language Registry, JsonRpcTransport, LspClient,
 * DiagnosticsService, SymbolService, IndexingService, SemanticTokenService,
 * Protocol converters, LspService, LspSettingsService, and Error Recovery.
 */

import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';
import { EventEmitter } from 'events';

// ─── Mock child_process.spawn ─────────────────────────────────────────────────

const mockStdin = { write: jest.fn() };
const mockStdout = new EventEmitter() as EventEmitter & { resume?: () => void };
const mockStderr = new EventEmitter();

const mockProcess = Object.assign(new EventEmitter(), {
  pid: 12345,
  stdin: mockStdin,
  stdout: mockStdout,
  stderr: mockStderr,
  killed: false,
  kill: jest.fn(),
});

jest.mock('child_process', () => ({
  spawn: jest.fn(() => mockProcess),
}));

// ─── Imports ──────────────────────────────────────────────────────────────────

import { LanguageRegistry } from '../packages/lsp/src/registry';
import { JsonRpcTransport } from '../packages/lsp/src/transport';
import { LspClient } from '../packages/lsp/src/client';
import { DiagnosticsService } from '../packages/lsp/src/diagnostics';
import { SymbolService } from '../packages/lsp/src/symbols';
import { IndexingService } from '../packages/lsp/src/indexing';
import { SemanticTokenService } from '../packages/lsp/src/semantic';
import { LspSettingsService } from '../packages/lsp/src/services/settings';
import { DEFAULT_LSP_SETTINGS } from '../packages/lsp/src/models';
import {
  fromProtocolDiagnostic,
  fromProtocolCompletionItem,
  fromProtocolHover,
  fromProtocolDocumentSymbol,
  fromProtocolLocation,
  fromProtocolTextEdit,
  fromProtocolSignatureHelp,
  monacoPositionToLsp,
  lspPositionToMonaco,
  lspRangeToMonaco,
  pathToUri,
  uriToPath,
  rangesEqual,
  positionInRange,
} from '../packages/lsp/src';

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Simulate a raw JSON-RPC response being emitted from mock stdout */
function emitResponse(id: number | string, result: unknown): void {
  const body = JSON.stringify({ jsonrpc: '2.0', id, result });
  const msg = `Content-Length: ${Buffer.byteLength(body)}\r\n\r\n${body}`;
  mockStdout.emit('data', Buffer.from(msg));
}

function emitNotification(method: string, params: unknown): void {
  const body = JSON.stringify({ jsonrpc: '2.0', method, params });
  const msg = `Content-Length: ${Buffer.byteLength(body)}\r\n\r\n${body}`;
  mockStdout.emit('data', Buffer.from(msg));
}

// ─── Test Suites ─────────────────────────────────────────────────────────────

describe('Phase 5 — Language Intelligence System', () => {

  beforeEach(() => {
    jest.clearAllMocks();
    mockStdin.write.mockClear();
    mockStdout.removeAllListeners();
  });

  // ─── 1. Language Registry ──────────────────────────────────────────────────

  describe('LanguageRegistry', () => {
    afterAll(() => {
      // Re-register built-ins that may have been cleared
      LanguageRegistry.register({ id: 'typescript', name: 'TypeScript', extensions: ['.ts', '.tsx'] });
    });

    it('registers a language definition', () => {
      LanguageRegistry.register({ id: 'test-lang', name: 'Test', extensions: ['.test'] });
      expect(LanguageRegistry.has('test-lang')).toBe(true);
      expect(LanguageRegistry.get('test-lang')?.name).toBe('Test');
    });

    it('resolves by file URI extension', () => {
      const def = LanguageRegistry.getByUri('file:///src/app.ts');
      expect(def?.id).toBe('typescript');
    });

    it('returns undefined for unknown extension', () => {
      expect(LanguageRegistry.getByUri('file:///src/app.xyz123')).toBeUndefined();
    });

    it('unregisters a language', () => {
      LanguageRegistry.register({ id: 'temp', name: 'Temp', extensions: ['.tmp'] });
      LanguageRegistry.unregister('temp');
      expect(LanguageRegistry.has('temp')).toBe(false);
    });

    it('lists all registered languages', () => {
      const all = LanguageRegistry.getAll();
      expect(all.length).toBeGreaterThan(5);
    });

    it('has all future language stubs registered', () => {
      for (const id of ['python', 'rust', 'go', 'java', 'kotlin']) {
        expect(LanguageRegistry.has(id)).toBe(true);
      }
    });
  });

  // ─── 2. JSON-RPC Transport ────────────────────────────────────────────────

  describe('JsonRpcTransport', () => {
    let transport: JsonRpcTransport;

    beforeEach(() => {
      transport = new JsonRpcTransport(mockProcess as any, 500);
    });

    afterEach(() => {
      // Don't dispose — mock process is shared
    });

    it('sends a request with correct Content-Length header', async () => {
      const reqPromise = transport.request('initialize', { processId: 1 });
      // Immediately emit the response
      emitResponse(1, { capabilities: {} });
      const result = await reqPromise;
      expect(result).toEqual({ capabilities: {} });

      const written = (mockStdin.write as jest.Mock).mock.calls[0]![0] as string;
      expect(written).toContain('Content-Length:');
      expect(written).toContain('"method":"initialize"');
    });

    it('resolves pending request on response', async () => {
      const p = transport.request<string>('test/method', {});
      emitResponse(1, 'hello');
      const res = await p;
      expect(res).toBe('hello');
    });

    it('rejects on LSP error response', async () => {
      const p = transport.request('fail/method', {});
      const body = JSON.stringify({ jsonrpc: '2.0', id: 1, error: { code: -32601, message: 'Method not found' } });
      mockStdout.emit('data', Buffer.from(`Content-Length: ${Buffer.byteLength(body)}\r\n\r\n${body}`));
      await expect(p).rejects.toThrow('Method not found');
    });

    it('emits notification events for server pushes', (done) => {
      transport.on('notification', (msg: { method: string; params: unknown }) => {
        expect(msg.method).toBe('window/showMessage');
        done();
      });
      emitNotification('window/showMessage', { type: 3, message: 'hello' });
    });

    it('sends one-way notify without expecting response', () => {
      transport.notify('textDocument/didOpen', { textDocument: { uri: 'file:///a.ts' } });
      expect(mockStdin.write).toHaveBeenCalledTimes(1);
    });

    it('handles multi-chunk framing correctly', async () => {
      const p = transport.request<number>('chunk/test', {});
      const body = JSON.stringify({ jsonrpc: '2.0', id: 1, result: 42 });
      const full = `Content-Length: ${Buffer.byteLength(body)}\r\n\r\n${body}`;
      // Split into two chunks
      mockStdout.emit('data', Buffer.from(full.slice(0, 20)));
      mockStdout.emit('data', Buffer.from(full.slice(20)));
      const res = await p;
      expect(res).toBe(42);
    });
  });

  // ─── 3. LspClient ────────────────────────────────────────────────────────

  describe('LspClient', () => {
    let transport: JsonRpcTransport;
    let client: LspClient;

    beforeEach(() => {
      transport = new JsonRpcTransport(mockProcess as any, 500);
      client = new LspClient('typescript', transport);
    });

    it('sends didOpen notification', () => {
      client.didOpen('file:///a.ts', 'const x = 1;');
      const call = (mockStdin.write as jest.Mock).mock.calls[0]![0] as string;
      expect(call).toContain('"textDocument/didOpen"');
      expect(call).toContain('"languageId":"typescript"');
    });

    it('does not send duplicate didOpen', () => {
      client.didOpen('file:///a.ts', 'const x = 1;');
      client.didOpen('file:///a.ts', 'const x = 1;');
      expect(mockStdin.write).toHaveBeenCalledTimes(1);
    });

    it('sends didChange and increments version', () => {
      client.didOpen('file:///a.ts', 'v1');
      client.didChange('file:///a.ts', 'v2');
      const changeCall = (mockStdin.write as jest.Mock).mock.calls[1]![0] as string;
      expect(changeCall).toContain('"textDocument/didChange"');
      expect(changeCall).toContain('"version":2');
    });

    it('sends didClose notification', () => {
      client.didOpen('file:///a.ts', 'v1');
      client.didClose('file:///a.ts');
      const closeCall = (mockStdin.write as jest.Mock).mock.calls[1]![0] as string;
      expect(closeCall).toContain('"textDocument/didClose"');
    });

    it('requests completion and returns converted items', async () => {
      const completionPromise = client.completion('file:///a.ts', { line: 0, character: 5 });
      emitResponse(1, { items: [{ label: 'myFunc', kind: 3, detail: 'function' }] });
      const items = await completionPromise;
      expect(items).toHaveLength(1);
      expect(items[0]!.label).toBe('myFunc');
      expect(items[0]!.kind).toBe('Function');
    });

    it('requests hover and returns result', async () => {
      const hoverPromise = client.hover('file:///a.ts', { line: 1, character: 3 });
      emitResponse(1, { contents: 'const x: number', range: { start: { line: 1, character: 0 }, end: { line: 1, character: 5 } } });
      const hover = await hoverPromise;
      expect(hover?.contents).toBe('const x: number');
    });

    it('requests definition and returns locations', async () => {
      const defPromise = client.definition('file:///a.ts', { line: 2, character: 3 });
      emitResponse(1, [{ uri: 'file:///b.ts', range: { start: { line: 0, character: 0 }, end: { line: 0, character: 10 } } }]);
      const locs = await defPromise;
      expect(locs).toHaveLength(1);
      expect(locs[0]!.uri).toBe('file:///b.ts');
    });

    it('requests rename and returns workspace edit', async () => {
      const renamePromise = client.rename('file:///a.ts', { line: 0, character: 6 }, 'newName');
      emitResponse(1, { changes: { 'file:///a.ts': [{ range: { start: { line: 0, character: 6 }, end: { line: 0, character: 12 } }, newText: 'newName' }] } });
      const result = await renamePromise;
      expect(result?.changes['file:///a.ts']).toHaveLength(1);
      expect(result?.changes['file:///a.ts']![0]!.newText).toBe('newName');
    });

    it('emits diagnostics on publishDiagnostics notification', (done) => {
      client.on('diagnostics', (ev: { uri: string }) => {
        expect(ev.uri).toBe('file:///a.ts');
        done();
      });
      emitNotification('textDocument/publishDiagnostics', {
        uri: 'file:///a.ts',
        diagnostics: [{ severity: 1, message: 'Type error', range: { start: { line: 0, character: 0 }, end: { line: 0, character: 5 } } }],
      });
    });

    it('requests document symbols', async () => {
      const symPromise = client.documentSymbols('file:///a.ts');
      emitResponse(1, [{ name: 'MyClass', kind: 5, range: { start: { line: 0, character: 0 }, end: { line: 10, character: 1 } }, selectionRange: { start: { line: 0, character: 6 }, end: { line: 0, character: 13 } } }]);
      const syms = await symPromise;
      expect(syms).toHaveLength(1);
      expect(syms[0]!.name).toBe('MyClass');
      expect(syms[0]!.kind).toBe('Class');
    });
  });

  // ─── 4. DiagnosticsService ────────────────────────────────────────────────

  describe('DiagnosticsService', () => {
    it('publishes and retrieves diagnostics', () => {
      const svc = new DiagnosticsService();
      svc.publish('file:///a.ts', [
        { uri: 'file:///a.ts', severity: 'error', message: 'Err1', range: { start: { line: 0, character: 0 }, end: { line: 0, character: 5 } } },
      ]);
      expect(svc.get('file:///a.ts')).toHaveLength(1);
      expect(svc.getErrorCount()).toBe(1);
    });

    it('filters diagnostics by level', () => {
      const svc = new DiagnosticsService({ diagnosticsLevel: 'errors' });
      svc.publish('file:///a.ts', [
        { uri: 'file:///a.ts', severity: 'error', message: 'E', range: { start: { line: 0, character: 0 }, end: { line: 0, character: 1 } } },
        { uri: 'file:///a.ts', severity: 'warning', message: 'W', range: { start: { line: 1, character: 0 }, end: { line: 1, character: 1 } } },
        { uri: 'file:///a.ts', severity: 'information', message: 'I', range: { start: { line: 2, character: 0 }, end: { line: 2, character: 1 } } },
      ]);
      expect(svc.get('file:///a.ts')).toHaveLength(1);
    });

    it('suppresses all diagnostics when level is off', () => {
      const svc = new DiagnosticsService({ diagnosticsLevel: 'off' });
      svc.publish('file:///a.ts', [
        { uri: 'file:///a.ts', severity: 'error', message: 'E', range: { start: { line: 0, character: 0 }, end: { line: 0, character: 1 } } },
      ]);
      expect(svc.get('file:///a.ts')).toHaveLength(0);
    });

    it('clears diagnostics for a URI', () => {
      const svc = new DiagnosticsService();
      svc.publish('file:///a.ts', [{ uri: 'file:///a.ts', severity: 'error', message: 'x', range: { start: { line: 0, character: 0 }, end: { line: 0, character: 1 } } }]);
      svc.clear('file:///a.ts');
      expect(svc.get('file:///a.ts')).toHaveLength(0);
    });

    it('emits changed events', (done) => {
      const svc = new DiagnosticsService();
      svc.on('changed', (ev: { uri: string }) => {
        expect(ev.uri).toBe('file:///test.ts');
        done();
      });
      svc.publish('file:///test.ts', []);
    });
  });

  // ─── 5. SymbolService ────────────────────────────────────────────────────

  describe('SymbolService', () => {
    const mockSymbols = [
      {
        name: 'MyClass', kind: 'Class' as const,
        range: { start: { line: 0, character: 0 }, end: { line: 20, character: 1 } },
        selectionRange: { start: { line: 0, character: 6 }, end: { line: 0, character: 13 } },
        children: [
          {
            name: 'myMethod', kind: 'Method' as const,
            range: { start: { line: 5, character: 2 }, end: { line: 10, character: 3 } },
            selectionRange: { start: { line: 5, character: 2 }, end: { line: 5, character: 10 } },
          },
        ],
      },
    ];

    it('flattens nested symbols', () => {
      const svc = new SymbolService();
      const flat = svc.flatten(mockSymbols);
      expect(flat).toHaveLength(2);
      expect(flat[0]!.depth).toBe(0);
      expect(flat[1]!.depth).toBe(1);
    });

    it('finds symbol at a given line', () => {
      const svc = new SymbolService();
      const sym = svc.findAtLine(mockSymbols, 7);
      expect(sym?.name).toBe('myMethod');
    });

    it('returns undefined for line outside any symbol', () => {
      const svc = new SymbolService();
      expect(svc.findAtLine(mockSymbols, 99)).toBeUndefined();
    });
  });

  // ─── 6. IndexingService ──────────────────────────────────────────────────

  describe('IndexingService', () => {
    const symbols = [
      {
        name: 'AuthService', kind: 'Class' as const,
        range: { start: { line: 0, character: 0 }, end: { line: 30, character: 1 } },
        selectionRange: { start: { line: 0, character: 6 }, end: { line: 0, character: 17 } },
        children: [
          {
            name: 'login', kind: 'Method' as const,
            range: { start: { line: 5, character: 2 }, end: { line: 15, character: 3 } },
            selectionRange: { start: { line: 5, character: 2 }, end: { line: 5, character: 7 } },
          },
        ],
      },
    ];

    it('indexes symbols and updates counts', () => {
      const svc = new IndexingService();
      svc.index('file:///auth.ts', symbols);
      expect(svc.fileCount).toBe(1);
      expect(svc.symbolCount).toBe(2);
    });

    it('searches by name substring', () => {
      const svc = new IndexingService();
      svc.index('file:///auth.ts', symbols);
      const results = svc.search('auth');
      expect(results.some((r) => r.name === 'AuthService')).toBe(true);
    });

    it('search is case-insensitive', () => {
      const svc = new IndexingService();
      svc.index('file:///auth.ts', symbols);
      expect(svc.search('AUTH')).toHaveLength(1);
    });

    it('removes a file from index', () => {
      const svc = new IndexingService();
      svc.index('file:///auth.ts', symbols);
      svc.remove('file:///auth.ts');
      expect(svc.fileCount).toBe(0);
      expect(svc.search('auth')).toHaveLength(0);
    });
  });

  // ─── 7. SemanticTokenService ─────────────────────────────────────────────

  describe('SemanticTokenService', () => {
    it('decodes relative token data correctly', async () => {
      const svc = new SemanticTokenService();
      const mockClient = {
        semanticTokensFull: jest.fn().mockResolvedValue(
          // deltaLine, deltaChar, length, typeIndex, modBits
          // Token 1: line=0, char=4, len=3, type=class(4), mods=declaration(1)
          // Token 2: line=1, char=2, len=5, type=method(13), mods=0
          [0, 4, 3, 4, 1, 1, 2, 5, 13, 0]
        ),
      } as any;

      const tokens = await svc.getTokens(mockClient, 'file:///a.ts');
      expect(tokens).toHaveLength(2);
      expect(tokens[0]!.tokenType).toBe('interface');  // index 4 = interface
      expect(tokens[0]!.tokenModifiers).toContain('declaration');
      expect(tokens[1]!.line).toBe(1);
      expect(tokens[1]!.startChar).toBe(2);
      expect(tokens[1]!.tokenType).toBe('method');  // index 13 = method
    });
  });

  // ─── 8. Protocol Converters ──────────────────────────────────────────────

  describe('Protocol Converters', () => {
    it('fromProtocolDiagnostic converts severity correctly', () => {
      const d = fromProtocolDiagnostic('file:///a.ts', {
        severity: 2, message: 'warn', code: 'W001',
        range: { start: { line: 0, character: 0 }, end: { line: 0, character: 5 } },
      });
      expect(d.severity).toBe('warning');
      expect(d.message).toBe('warn');
      expect(d.code).toBe('W001');
    });

    it('fromProtocolCompletionItem maps kind labels', () => {
      const item = fromProtocolCompletionItem({ label: 'foo', kind: 2, detail: 'method' });
      expect(item.kind).toBe('Method');
    });

    it('fromProtocolHover with markdown contents', () => {
      const h = fromProtocolHover({ contents: { value: '**bold**' } });
      expect(h?.contents).toBe('**bold**');
    });

    it('fromProtocolDocumentSymbol with nested children', () => {
      const sym = fromProtocolDocumentSymbol({
        name: 'Outer', kind: 5,
        range: { start: { line: 0, character: 0 }, end: { line: 10, character: 1 } },
        selectionRange: { start: { line: 0, character: 6 }, end: { line: 0, character: 11 } },
        children: [{ name: 'inner', kind: 12, range: { start: { line: 1, character: 2 }, end: { line: 5, character: 3 } }, selectionRange: { start: { line: 1, character: 2 }, end: { line: 1, character: 7 } } }],
      });
      expect(sym.kind).toBe('Class');
      expect(sym.children).toHaveLength(1);
      expect(sym.children![0]!.kind).toBe('Function');
    });
  });

  // ─── 9. Utility Functions ─────────────────────────────────────────────────

  describe('Utility Functions', () => {
    it('monacoPositionToLsp converts 1-based to 0-based', () => {
      expect(monacoPositionToLsp(5, 10)).toEqual({ line: 4, character: 9 });
    });

    it('lspPositionToMonaco converts 0-based to 1-based', () => {
      expect(lspPositionToMonaco(4, 9)).toEqual({ lineNumber: 5, column: 10 });
    });

    it('lspRangeToMonaco converts a range', () => {
      const r = lspRangeToMonaco({ start: { line: 0, character: 0 }, end: { line: 0, character: 5 } });
      expect(r.startLineNumber).toBe(1);
      expect(r.endColumn).toBe(6);
    });

    it('pathToUri normalizes file paths', () => {
      expect(pathToUri('/home/user/file.ts')).toBe('file:///home/user/file.ts');
      expect(pathToUri('file:///already.ts')).toBe('file:///already.ts');
    });

    it('rangesEqual compares correctly', () => {
      const r = { start: { line: 0, character: 0 }, end: { line: 0, character: 5 } };
      expect(rangesEqual(r, { ...r })).toBe(true);
      expect(rangesEqual(r, { start: { line: 1, character: 0 }, end: { line: 1, character: 5 } })).toBe(false);
    });

    it('positionInRange identifies inside/outside', () => {
      const range = { start: { line: 2, character: 0 }, end: { line: 5, character: 10 } };
      expect(positionInRange({ line: 3, character: 5 }, range)).toBe(true);
      expect(positionInRange({ line: 6, character: 0 }, range)).toBe(false);
    });
  });

  // ─── 10. LSP Settings Persistence ────────────────────────────────────────

  describe('LspSettingsService', () => {
    let tempFile: string;
    let svc: LspSettingsService;

    beforeAll(() => {
      tempFile = path.join(os.tmpdir(), `nexus-lsp-settings-${Date.now()}.json`);
    });

    beforeEach(() => {
      svc = new LspSettingsService(tempFile);
    });

    afterEach(() => {
      svc.clean();
    });

    it('loads defaults when file does not exist', () => {
      const s = svc.load();
      expect(s.enabled).toBe(true);
      expect(s.maxCompletionItems).toBe(50);
    });

    it('saves and reloads custom settings', () => {
      svc.save({ ...DEFAULT_LSP_SETTINGS, hoverDelayMs: 999, formatOnSave: true });
      const loaded = svc.load();
      expect(loaded.hoverDelayMs).toBe(999);
      expect(loaded.formatOnSave).toBe(true);
    });

    it('merges saved settings with defaults (resilient to new keys)', () => {
      fs.writeFileSync(tempFile, JSON.stringify({ hoverDelayMs: 42 }), 'utf8');
      const loaded = svc.load();
      expect(loaded.hoverDelayMs).toBe(42);
      expect(loaded.enabled).toBe(true); // default
    });
  });

  // ─── 11. Error Recovery ─────────────────────────────────────────────────

  describe('Error Recovery (Transport)', () => {
    it('rejects pending request on transport dispose', async () => {
      const transport = new JsonRpcTransport(mockProcess as any, 5000);
      const p = transport.request('long/request', {});
      transport.dispose();
      await expect(p).rejects.toThrow('Transport disposed');
    });

    it('times out pending request after timeout', async () => {
      const transport = new JsonRpcTransport(mockProcess as any, 50);
      const p = transport.request('slow/request', {});
      await expect(p).rejects.toThrow('timed out');
    });
  });

});
