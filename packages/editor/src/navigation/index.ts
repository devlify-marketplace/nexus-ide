/**
 * @nexus/editor — Navigation Subsystem
 */

import * as monaco from 'monaco-editor';
import { IEditorPosition } from '../models';

export interface IBreadcrumbItem {
  name: string;
  uri?: string;
  isFolder: boolean;
}

export class NavigationController {
  private _historyStack: { uri: string; position: IEditorPosition }[] = [];
  private _historyPointer: number = -1;

  constructor() {}

  /** Triggers the Go To Line input overlay in Monaco */
  public showGoToLineWidget(editor: monaco.editor.IStandaloneCodeEditor): void {
    const action = editor.getAction('editor.action.gotoLine');
    if (action) {
      action.run();
    }
  }

  /** Moves cursor and scrolls editor to a specific line */
  public goToLine(editor: monaco.editor.IStandaloneCodeEditor, line: number): void {
    const position = { lineNumber: line, column: 1 };
    editor.setPosition(position);
    editor.revealLineInCenter(line, monaco.editor.ScrollType.Smooth);
    editor.focus();
  }

  /** Pushes a new position to location navigation history */
  public pushLocation(uri: string, position: IEditorPosition): void {
    // If we were in the middle of history stack, truncate forward history
    if (this._historyPointer < this._historyStack.length - 1) {
      this._historyStack = this._historyStack.slice(0, this._historyPointer + 1);
    }
    
    // Avoid double pushes of the exact same location
    const last = this._historyStack[this._historyStack.length - 1];
    if (last && last.uri === uri && last.position.line === position.line) {
      return;
    }

    this._historyStack.push({ uri, position });
    this._historyPointer++;

    if (this._historyStack.length > 200) {
      this._historyStack.shift();
      this._historyPointer--;
    }
  }

  /** Moves backward in navigation location history */
  public navigateBack(): { uri: string; position: IEditorPosition } | null {
    if (this._historyPointer > 0) {
      this._historyPointer--;
      return this._historyStack[this._historyPointer] || null;
    }
    return null;
  }

  /** Moves forward in navigation location history */
  public navigateForward(): { uri: string; position: IEditorPosition } | null {
    if (this._historyPointer < this._historyStack.length - 1) {
      this._historyPointer++;
      return this._historyStack[this._historyPointer] || null;
    }
    return null;
  }

  /** Resolves breadcrumb items from a file path/URI */
  public getBreadcrumbs(uri: string): IBreadcrumbItem[] {
    try {
      // Decode or strip protocol
      const parsedPath = uri.startsWith('file://') ? uri.substring(7) : uri;
      const parts = parsedPath.split('/').filter(Boolean);
      
      return parts.map((part, index) => {
        const partialPath = 'file:///' + parts.slice(0, index + 1).join('/');
        const isLast = index === parts.length - 1;
        return {
          name: part,
          uri: partialPath,
          isFolder: !isLast,
        };
      });
    } catch {
      return [];
    }
  }

  /** Synchronizes scrolling between two editor instances */
  public syncScroll(
    sourceEditor: monaco.editor.IStandaloneCodeEditor,
    targetEditor: monaco.editor.IStandaloneCodeEditor
  ): monaco.IDisposable {
    return sourceEditor.onDidScrollChange((e) => {
      if (e.scrollTopChanged) {
        targetEditor.setScrollTop(e.scrollTop);
      }
      if (e.scrollLeftChanged) {
        targetEditor.setScrollLeft(e.scrollLeft);
      }
    });
  }
}
