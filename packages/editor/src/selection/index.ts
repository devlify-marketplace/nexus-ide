/**
 * @nexus/editor — Selection Engine
 */

import * as monaco from 'monaco-editor';

export class SelectionController {
  constructor() {}

  /** Selects all occurrences of the currently selected text or word under cursor */
  public selectAllOccurrences(editor: monaco.editor.IStandaloneCodeEditor): void {
    const action = editor.getAction('editor.action.selectHighlights');
    if (action) {
      action.run();
    }
  }

  /** Expands the selection smartly based on syntax tree */
  public expandSelection(editor: monaco.editor.IStandaloneCodeEditor): void {
    const action = editor.getAction('editor.action.smartSelect.expand');
    if (action) {
      action.run();
    }
  }

  /** Shrinks the selection smartly based on syntax tree */
  public shrinkSelection(editor: monaco.editor.IStandaloneCodeEditor): void {
    const action = editor.getAction('editor.action.smartSelect.shrink');
    if (action) {
      action.run();
    }
  }

  /** Selects the entire current line */
  public selectCurrentLine(editor: monaco.editor.IStandaloneCodeEditor): void {
    const position = editor.getPosition();
    if (!position) return;

    const line = position.lineNumber;
    const model = editor.getModel();
    if (!model) return;

    const maxCol = model.getLineMaxColumn(line);
    editor.setSelection(new monaco.Selection(line, 1, line, maxCol));
  }

  /** Selects word under cursor */
  public selectWordUnderCursor(editor: monaco.editor.IStandaloneCodeEditor): void {
    const position = editor.getPosition();
    if (!position) return;

    const model = editor.getModel();
    if (!model) return;

    const wordInfo = model.getWordAtPosition(position);
    if (wordInfo) {
      editor.setSelection(new monaco.Selection(
        position.lineNumber,
        wordInfo.startColumn,
        position.lineNumber,
        wordInfo.endColumn
      ));
    }
  }

  /** Gets all active selection ranges */
  public getSelections(editor: monaco.editor.IStandaloneCodeEditor): monaco.ISelection[] {
    return editor.getSelections() || [];
  }

  /** Sets multiple selection ranges */
  public setSelections(editor: monaco.editor.IStandaloneCodeEditor, selections: monaco.ISelection[]): void {
    editor.setSelections(selections);
  }
}
