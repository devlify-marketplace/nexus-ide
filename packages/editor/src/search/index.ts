/**
 * @nexus/editor — Search Subsystem (Editor-only Find & Replace)
 */

import * as monaco from 'monaco-editor';

export interface ISearchOptions {
  matchCase?: boolean;
  wholeWord?: boolean;
  isRegex?: boolean;
}

export class SearchController {
  constructor() {}

  /** Triggers the built-in Monaco Find/Replace widget */
  public showFindWidget(editor: monaco.editor.IStandaloneCodeEditor): void {
    const action = editor.getAction('actions.find');
    if (action) {
      action.run();
    }
  }

  /** Finds matches programmatically in the current editor model */
  public findMatches(
    editor: monaco.editor.IStandaloneCodeEditor,
    query: string,
    options: ISearchOptions = {}
  ): monaco.editor.FindMatch[] {
    const model = editor.getModel();
    if (!model || !query) return [];

    const { matchCase = false, wholeWord = false, isRegex = false } = options;
    return model.findMatches(query, true, isRegex, matchCase, wholeWord ? '` ~!@#$%^&*()-_=+[{]}\\|;:\'",.<>/?' : null, false);
  }

  /** Programmatically replaces a specific match range */
  public replaceMatch(
    editor: monaco.editor.IStandaloneCodeEditor,
    range: monaco.IRange,
    replaceText: string
  ): void {
    const model = editor.getModel();
    if (!model) return;

    editor.executeEdits('editor-search-replace', [
      {
        range,
        text: replaceText,
        forceMoveMarkers: true,
      },
    ]);
  }

  /** Programmatically replaces all occurrences of a search query */
  public replaceAll(
    editor: monaco.editor.IStandaloneCodeEditor,
    query: string,
    replaceText: string,
    options: ISearchOptions = {}
  ): number {
    const model = editor.getModel();
    if (!model || !query) return 0;

    const matches = this.findMatches(editor, query, options);
    if (matches.length === 0) return 0;

    const edits = matches.map((match) => ({
      range: match.range,
      text: replaceText,
      forceMoveMarkers: true,
    }));

    editor.executeEdits('editor-search-replace-all', edits);
    return edits.length;
  }
}
