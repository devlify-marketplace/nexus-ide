/**
 * @nexus/editor — Themes Subsystem
 */

import * as monaco from 'monaco-editor';
import { MonacoAdapterService } from '../services/monaco-adapter';

export const ONE_DARK_THEME: monaco.editor.IStandaloneThemeData = {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '5c6370', fontStyle: 'italic' },
    { token: 'keyword', foreground: 'c678dd' },
    { token: 'string', foreground: '98c379' },
    { token: 'number', foreground: 'd19a66' },
    { token: 'regexp', foreground: '56b6c2' },
    { token: 'type', foreground: 'e5c07b' },
    { token: 'class', foreground: 'e5c07b' },
    { token: 'function', foreground: '61afef' },
    { token: 'variable', foreground: 'abb2bf' },
    { token: 'operator', foreground: '56b6c2' },
  ],
  colors: {
    'editor.background': '#1e1e24',
    'editor.foreground': '#abb2bf',
    'editorCursor.foreground': '#528bff',
    'editor.lineHighlightBackground': '#2c313c33',
    'editorLineNumber.foreground': '#4b5263',
    'editorLineNumber.activeForeground': '#abb2bf',
    'editor.selectionBackground': '#3e4451',
    'editor.inactiveSelectionBackground': '#3e445166',
  },
};

export const LIGHT_MODERN_THEME: monaco.editor.IStandaloneThemeData = {
  base: 'vs',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '008000', fontStyle: 'italic' },
    { token: 'keyword', foreground: '0000ff' },
    { token: 'string', foreground: 'a31515' },
    { token: 'number', foreground: '098658' },
  ],
  colors: {
    'editor.background': '#ffffff',
    'editor.foreground': '#000000',
    'editorCursor.foreground': '#000000',
    'editorLineNumber.foreground': '#2b91af',
  },
};

export function registerThemes(adapter: MonacoAdapterService): void {
  adapter.registerTheme('one-dark', ONE_DARK_THEME);
  adapter.registerTheme('light-modern', LIGHT_MODERN_THEME);
}
