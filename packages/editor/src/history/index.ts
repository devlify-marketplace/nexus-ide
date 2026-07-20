/**
 * @nexus/editor — History Subsystem
 */

import * as monaco from 'monaco-editor';

export class HistoryController {
  constructor() {}

  /** Triggers undo operation in the editor */
  public undo(editor: monaco.editor.IStandaloneCodeEditor): void {
    editor.trigger('history', 'undo', null);
  }

  /** Triggers redo operation in the editor */
  public redo(editor: monaco.editor.IStandaloneCodeEditor): void {
    editor.trigger('history', 'redo', null);
  }
}
