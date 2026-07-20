/**
 * @nexus/editor — Formatting Subsystem
 */

import * as monaco from 'monaco-editor';

export class FormattingController {
  constructor() {}

  /** Formats the entire active document using registered providers */
  public formatDocument(editor: monaco.editor.IStandaloneCodeEditor): void {
    const action = editor.getAction('editor.action.formatDocument');
    if (action) {
      action.run();
    }
  }

  /** Formats only the selected text */
  public formatSelection(editor: monaco.editor.IStandaloneCodeEditor): void {
    const action = editor.getAction('editor.action.formatSelection');
    if (action) {
      action.run();
    }
  }
}
