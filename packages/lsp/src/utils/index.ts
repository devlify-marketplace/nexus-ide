/**
 * @nexus/lsp — LSP Utils
 *
 * Shared utility helpers: debounce, URI normalization, range comparison.
 */

import type { IRange } from '../models';

/** Creates a debounced version of a function. */
export function debounce<T extends (...args: unknown[]) => void>(fn: T, delayMs: number): T {
  let timer: NodeJS.Timeout | null = null;
  return ((...args: unknown[]) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { timer = null; fn(...args); }, delayMs);
  }) as T;
}

/** Normalize a file path to a file:// URI. */
export function pathToUri(filePath: string): string {
  if (filePath.startsWith('file://')) return filePath;
  return `file://${filePath.startsWith('/') ? '' : '/'}${filePath.replace(/\\/g, '/')}`;
}

/** Extract the file path from a file:// URI. */
export function uriToPath(uri: string): string {
  return uri.replace(/^file:\/\//, '');
}

/** Check if two ranges are identical. */
export function rangesEqual(a: IRange, b: IRange): boolean {
  return (
    a.start.line === b.start.line &&
    a.start.character === b.start.character &&
    a.end.line === b.end.line &&
    a.end.character === b.end.character
  );
}

/** Check if a position is inside a range (inclusive). */
export function positionInRange(pos: { line: number; character: number }, range: IRange): boolean {
  if (pos.line < range.start.line || pos.line > range.end.line) return false;
  if (pos.line === range.start.line && pos.character < range.start.character) return false;
  if (pos.line === range.end.line && pos.character > range.end.character) return false;
  return true;
}

/** Convert a Monaco 1-based position to a 0-based LSP position. */
export function monacoPositionToLsp(lineNumber: number, column: number): { line: number; character: number } {
  return { line: lineNumber - 1, character: column - 1 };
}

/** Convert a 0-based LSP position to a Monaco 1-based position. */
export function lspPositionToMonaco(line: number, character: number): { lineNumber: number; column: number } {
  return { lineNumber: line + 1, column: character + 1 };
}

/** Convert a 0-based LSP range to a Monaco 1-based IRange. */
export function lspRangeToMonaco(range: IRange): { startLineNumber: number; startColumn: number; endLineNumber: number; endColumn: number } {
  return {
    startLineNumber: range.start.line + 1,
    startColumn: range.start.character + 1,
    endLineNumber: range.end.line + 1,
    endColumn: range.end.character + 1,
  };
}
