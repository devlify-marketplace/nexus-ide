/**
 * @nexus/editor — Cursor Subsystem
 */

import * as monaco from 'monaco-editor';
import { IEditorPosition } from '../models';

export interface ICursorHistoryEntry {
  position: IEditorPosition;
  timestamp: number;
}

export class CursorController {
  private _history: Map<string, ICursorHistoryEntry[]> = new Map();

  constructor() {}

  /** Tracks cursor positions for a given URI history */
  public trackPosition(uri: string, position: IEditorPosition): void {
    let list = this._history.get(uri) || [];
    list.push({ position, timestamp: Date.now() });
    if (list.length > 100) {
      list.shift(); // Cap history at 100 entries
    }
    this._history.set(uri, list);
  }

  /** Gets cursor history for a given URI */
  public getHistory(uri: string): ICursorHistoryEntry[] {
    return this._history.get(uri) || [];
  }

  /** Clears cursor history for a given URI */
  public clearHistory(uri: string): void {
    this._history.delete(uri);
  }

  /** Adds an additional cursor position in Monaco Editor */
  public addCursor(editor: monaco.editor.IStandaloneCodeEditor, line: number, column: number): void {
    const selections = editor.getSelections() || [];
    const newSelection = new monaco.Selection(line, column, line, column);
    editor.setSelections([...selections, newSelection]);
  }

  /** Sets multiple cursors in Monaco Editor */
  public setMultipleCursors(editor: monaco.editor.IStandaloneCodeEditor, positions: IEditorPosition[]): void {
    const selections = positions.map(pos => new monaco.Selection(pos.line, pos.column, pos.line, pos.column));
    editor.setSelections(selections);
  }

  /** Moves cursor to a specific line and column and reveals it */
  public moveCursor(editor: monaco.editor.IStandaloneCodeEditor, line: number, column: number): void {
    const position = { lineNumber: line, column };
    editor.setPosition(position);
    editor.revealPositionInCenterIfOutsideViewport(position, monaco.editor.ScrollType.Smooth);
    editor.focus();
  }

  /** Smart cursor movement: move line up/down, start/end of line, word boundary */
  public triggerCoreCommand(editor: monaco.editor.IStandaloneCodeEditor, commandId: string): void {
    editor.trigger('keyboard', commandId, null);
  }
}
