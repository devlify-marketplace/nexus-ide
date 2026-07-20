/**
 * @nexus/editor — Models and Core Types
 */

export interface IEditorPosition {
  line: number;     // 1-based
  column: number;   // 1-based
}

export interface IEditorRange {
  start: IEditorPosition;
  end: IEditorPosition;
}

export interface IEditorSelection extends IEditorRange {
  active: IEditorPosition;  // cursor position
  anchor: IEditorPosition;  // selection start position
}

export interface IEditorModel {
  uri: string;
  content: string;
  languageId: string;
  isDirty: boolean;
  version: number;
}

export interface IEditorTab {
  id: string;
  uri: string;
  isPinned: boolean;
  isPreview: boolean;
  model: IEditorModel;
}

export interface IEditorGroup {
  id: string;
  tabIds: string[];
  activeTabId: string | null;
}

export interface IEditorSettings {
  autoSave: 'off' | 'afterDelay' | 'onFocusChange' | 'onWindowChange';
  autoSaveDelay: number; // in ms
  wordWrap: 'on' | 'off' | 'wordWrapColumn' | 'bounded';
  tabSize: number;
  insertSpaces: boolean;
  cursorStyle: 'line' | 'block' | 'underline' | 'line-thin' | 'block-outline' | 'underline-thin';
  cursorBlinking: 'blink' | 'smooth' | 'phase' | 'expand' | 'solid';
  smoothScrolling: boolean;
  minimap: boolean;
  folding: boolean;
  lineNumbers: 'on' | 'off' | 'relative' | 'interval';
  renderWhitespace: 'none' | 'boundary' | 'selection' | 'trailing' | 'all';
  fontFamily: string;
  fontSize: number;
  fontWeight: string;
  lineHeight: number;
  letterSpacing: number;
  ligatures: boolean;
  theme: string;
}

export type EditorLayoutKind = 'single' | 'split-horizontal' | 'split-vertical';
