/**
 * @nexus/lsp — Protocol Converters
 *
 * Bidirectional helpers between Nexus internal types and raw LSP protocol objects.
 */

import type {
  IPosition, IRange, ICompletionItem, IHoverResult, IDocumentSymbol,
  ILocation, ITextEdit, IRenameResult, IDiagnostic, DiagnosticSeverity,
  CompletionItemKind, SymbolKind, ISignatureHelp, ICodeAction, IWorkspaceEdit,
} from '../models';

// ─── Position / Range ────────────────────────────────────────────────────────

export function toProtocolPosition(pos: IPosition): { line: number; character: number } {
  return { line: pos.line, character: pos.character };
}

export function fromProtocolPosition(p: { line: number; character: number }): IPosition {
  return { line: p.line, character: p.character };
}

export function fromProtocolRange(r: { start: { line: number; character: number }; end: { line: number; character: number } }): IRange {
  return { start: fromProtocolPosition(r.start), end: fromProtocolPosition(r.end) };
}

// ─── TextDocument Identity ────────────────────────────────────────────────────

export function textDocumentIdentifier(uri: string): { uri: string } {
  return { uri };
}

export function textDocumentPositionParams(uri: string, position: IPosition) {
  return { textDocument: textDocumentIdentifier(uri), position: toProtocolPosition(position) };
}

// ─── Diagnostics ─────────────────────────────────────────────────────────────

const SEV_MAP: Record<number, DiagnosticSeverity> = {
  1: 'error', 2: 'warning', 3: 'information', 4: 'hint',
};

export function fromProtocolDiagnostic(uri: string, d: Record<string, unknown>): IDiagnostic {
  return {
    uri,
    severity: SEV_MAP[(d.severity as number) ?? 1] ?? 'error',
    code: d.code as string | number | undefined,
    source: d.source as string | undefined,
    message: d.message as string,
    range: fromProtocolRange(d.range as { start: { line: number; character: number }; end: { line: number; character: number } }),
  };
}

// ─── Completion ───────────────────────────────────────────────────────────────

const KIND_LABELS: CompletionItemKind[] = [
  'Text', 'Method', 'Function', 'Constructor', 'Field', 'Variable',
  'Class', 'Interface', 'Module', 'Property', 'Unit', 'Value',
  'Enum', 'Keyword', 'Snippet', 'Color', 'File', 'Reference',
  'Folder', 'EnumMember', 'Constant', 'Struct', 'Event', 'Operator',
  'TypeParameter',
];

export function fromProtocolCompletionItem(item: Record<string, unknown>): ICompletionItem {
  const kind = typeof item.kind === 'number' ? KIND_LABELS[item.kind - 1] : undefined;
  return {
    label: item.label as string,
    kind,
    detail: item.detail as string | undefined,
    documentation: typeof item.documentation === 'string'
      ? item.documentation
      : (item.documentation as { value?: string } | undefined)?.value,
    sortText: item.sortText as string | undefined,
    filterText: item.filterText as string | undefined,
    insertText: (item.insertText ?? item.label) as string,
    additionalTextEdits: Array.isArray(item.additionalTextEdits)
      ? (item.additionalTextEdits as Array<Record<string, unknown>>).map(fromProtocolTextEdit)
      : undefined,
    data: item.data,
  };
}

// ─── Hover ────────────────────────────────────────────────────────────────────

export function fromProtocolHover(h: Record<string, unknown> | null): IHoverResult | null {
  if (!h) return null;
  const contents = typeof h.contents === 'string'
    ? h.contents
    : Array.isArray(h.contents)
    ? (h.contents as string[])
    : (h.contents as { value?: string })?.value ?? '';
  return {
    contents,
    range: h.range ? fromProtocolRange(h.range as { start: { line: number; character: number }; end: { line: number; character: number } }) : undefined,
  };
}

// ─── Symbols ─────────────────────────────────────────────────────────────────

const SYMBOL_KINDS: SymbolKind[] = [
  'File', 'Module', 'Namespace', 'Package', 'Class', 'Method', 'Property',
  'Field', 'Constructor', 'Enum', 'Interface', 'Function', 'Variable',
  'Constant', 'String', 'Number', 'Boolean', 'Array', 'Object', 'Key',
  'Null', 'EnumMember', 'Struct', 'Event', 'Operator', 'TypeParameter',
];

export function fromProtocolDocumentSymbol(s: Record<string, unknown>): IDocumentSymbol {
  return {
    name: s.name as string,
    kind: SYMBOL_KINDS[((s.kind as number) ?? 1) - 1] ?? 'Variable',
    range: fromProtocolRange(s.range as { start: { line: number; character: number }; end: { line: number; character: number } }),
    selectionRange: fromProtocolRange(s.selectionRange as { start: { line: number; character: number }; end: { line: number; character: number } }),
    children: Array.isArray(s.children)
      ? (s.children as Array<Record<string, unknown>>).map(fromProtocolDocumentSymbol)
      : undefined,
  };
}

// ─── Locations ────────────────────────────────────────────────────────────────

export function fromProtocolLocation(loc: Record<string, unknown>): ILocation {
  return {
    uri: loc.uri as string,
    range: fromProtocolRange(loc.range as { start: { line: number; character: number }; end: { line: number; character: number } }),
  };
}

// ─── Text Edits ───────────────────────────────────────────────────────────────

export function fromProtocolTextEdit(e: Record<string, unknown>): ITextEdit {
  return {
    range: fromProtocolRange(e.range as { start: { line: number; character: number }; end: { line: number; character: number } }),
    newText: e.newText as string,
  };
}

// ─── Workspace Edit ───────────────────────────────────────────────────────────

export function fromProtocolWorkspaceEdit(we: Record<string, unknown>): IWorkspaceEdit {
  if (!we.changes) return { changes: {} };
  const raw = we.changes as Record<string, Array<Record<string, unknown>>>;
  const changes: Record<string, ITextEdit[]> = {};
  for (const [uri, edits] of Object.entries(raw)) {
    changes[uri] = edits.map(fromProtocolTextEdit);
  }
  return { changes };
}

// ─── Rename ───────────────────────────────────────────────────────────────────

export function fromProtocolRenameResult(we: Record<string, unknown>): IRenameResult {
  return { changes: fromProtocolWorkspaceEdit(we).changes ?? {} };
}

// ─── Signature Help ───────────────────────────────────────────────────────────

export function fromProtocolSignatureHelp(sh: Record<string, unknown> | null): ISignatureHelp | null {
  if (!sh) return null;
  return {
    signatures: Array.isArray(sh.signatures)
      ? (sh.signatures as Array<Record<string, unknown>>).map((s) => ({
          label: s.label as string,
          documentation: typeof s.documentation === 'string'
            ? s.documentation
            : (s.documentation as { value?: string } | undefined)?.value,
          parameters: Array.isArray(s.parameters)
            ? (s.parameters as Array<Record<string, unknown>>).map((p) => ({
                label: p.label as string | [number, number],
                documentation: p.documentation as string | undefined,
              }))
            : undefined,
        }))
      : [],
    activeSignature: sh.activeSignature as number | undefined,
    activeParameter: sh.activeParameter as number | undefined,
  };
}
