/**
 * @nexus/editor — Monaco Adapter Service
 */

import * as monaco from 'monaco-editor';
import { IEditorSettings } from '../models';

export class MonacoAdapterService {
  private _editors: Map<string, monaco.editor.IStandaloneCodeEditor> = new Map();
  private _models: Map<string, monaco.editor.ITextModel> = new Map();
  private _currentTheme: string = 'vs-dark';

  constructor() {}

  /** Translates our IEditorSettings to Monaco IEditorOptions */
  public translateSettings(settings: IEditorSettings, isLargeFile = false): monaco.editor.IEditorOptions {
    const options: monaco.editor.IEditorOptions = {
      smoothScrolling: settings.smoothScrolling,
      fontFamily: settings.fontFamily,
      fontSize: settings.fontSize,
      fontWeight: settings.fontWeight,
      lineHeight: settings.lineHeight,
      letterSpacing: settings.letterSpacing,
      fontLigatures: settings.ligatures,
      
      // Cursor Options
      cursorStyle: settings.cursorStyle,
      cursorBlinking: settings.cursorBlinking,
      cursorSmoothCaretAnimation: 'on',

      // Subsystems Config
      minimap: {
        enabled: isLargeFile ? false : settings.minimap,
        side: 'right',
      },
      folding: isLargeFile ? false : settings.folding,
      wordWrap: isLargeFile ? 'off' : settings.wordWrap,
      
      // Indentation Guides
      guides: {
        indentation: !isLargeFile,
        bracketPairs: !isLargeFile,
      },

      // Bracket Matching
      autoClosingBrackets: isLargeFile ? 'never' : 'always',
      autoClosingQuotes: isLargeFile ? 'never' : 'always',

      // Whitespace
      renderWhitespace: isLargeFile ? 'none' : settings.renderWhitespace,

      // Performance Optimizations for large files
      quickSuggestions: !isLargeFile,
      parameterHints: { enabled: !isLargeFile },
      links: !isLargeFile,
      contextmenu: true,
    };

    // Line Numbers translation
    if (settings.lineNumbers === 'relative') {
      options.lineNumbers = 'relative';
    } else if (settings.lineNumbers === 'off') {
      options.lineNumbers = 'off';
    } else {
      options.lineNumbers = 'on';
    }

    return options;
  }

  /** Checks if content is large enough to warrant optimizations (> 5MB) */
  private _isLargeContent(contentLength: number): boolean {
    return contentLength > 5 * 1024 * 1024; // 5 MB threshold
  }

  /** Creates and configures a Monaco Editor instance in a container */
  public createEditor(
    container: HTMLElement, 
    groupId: string, 
    settings: IEditorSettings,
    initialUri?: string
  ): monaco.editor.IStandaloneCodeEditor {
    // If editor already exists for this group, dispose it first
    this.disposeEditor(groupId);

    let initialModel: monaco.editor.ITextModel | undefined;
    if (initialUri) {
      initialModel = this._models.get(initialUri);
    }

    const isLarge = initialModel ? this._isLargeContent(initialModel.getValue().length) : false;
    const options = this.translateSettings(settings, isLarge);

    const editor = monaco.editor.create(container, {
      ...options,
      model: initialModel || null,
      theme: this._currentTheme,
      automaticLayout: true,
    });

    if (initialModel) {
      initialModel.updateOptions({
        tabSize: settings.tabSize,
        insertSpaces: settings.insertSpaces,
      });
    }

    this._editors.set(groupId, editor);
    return editor;
  }

  /** Disposes an editor instance by group ID */
  public disposeEditor(groupId: string): void {
    const editor = this._editors.get(groupId);
    if (editor) {
      editor.dispose();
      this._editors.delete(groupId);
    }
  }

  /** Returns or creates a Monaco Text Model for a given file URI */
  public getOrCreateModel(uri: string, content: string, languageId: string): monaco.editor.ITextModel {
    let model = this._models.get(uri);
    if (!model) {
      const monacoUri = monaco.Uri.parse(uri);
      // Clean up previous model with same URI if any to avoid errors
      const oldModel = monaco.editor.getModel(monacoUri);
      if (oldModel) {
        oldModel.dispose();
      }
      model = monaco.editor.createModel(content, languageId, monacoUri);
      this._models.set(uri, model);
    }
    return model;
  }

  /** Switches the model displayed in a group's editor */
  public switchModel(groupId: string, uri: string, settings: IEditorSettings): void {
    const editor = this._editors.get(groupId);
    const model = this._models.get(uri);
    if (editor && model) {
      const isLarge = this._isLargeContent(model.getValue().length);
      model.updateOptions({
        tabSize: settings.tabSize,
        insertSpaces: settings.insertSpaces,
      });
      editor.updateOptions(this.translateSettings(settings, isLarge));
      editor.setModel(model);
    }
  }

  /** Dynamically updates model language */
  public updateModelLanguage(uri: string, languageId: string): void {
    const model = this._models.get(uri);
    if (model) {
      monaco.editor.setModelLanguage(model, languageId);
    }
  }

  /** Disposes a text model by URI */
  public destroyModel(uri: string): void {
    const model = this._models.get(uri);
    if (model) {
      model.dispose();
      this._models.delete(uri);
    }
  }

  /** Applies updated settings to all active Monaco Editor instances */
  public applySettings(settings: IEditorSettings): void {
    this._editors.forEach((editor) => {
      const model = editor.getModel();
      if (model) {
        model.updateOptions({
          tabSize: settings.tabSize,
          insertSpaces: settings.insertSpaces,
        });
        const isLarge = this._isLargeContent(model.getValue().length);
        editor.updateOptions(this.translateSettings(settings, isLarge));
      }
    });
  }

  /** Defines a custom editor theme */
  public registerTheme(themeId: string, themeData: monaco.editor.IStandaloneThemeData): void {
    monaco.editor.defineTheme(themeId, themeData);
  }

  /** Sets the active theme across all editors */
  public setTheme(themeId: string): void {
    this._currentTheme = themeId;
    monaco.editor.setTheme(themeId);
  }

  /** Gets an editor instance by group ID */
  public getEditor(groupId: string): monaco.editor.IStandaloneCodeEditor | undefined {
    return this._editors.get(groupId);
  }

  /** Returns all active editors */
  public getEditors(): Map<string, monaco.editor.IStandaloneCodeEditor> {
    return this._editors;
  }

  /** Disposes all editors and models managed by the service */
  public dispose(): void {
    this._editors.forEach((editor) => editor.dispose());
    this._editors.clear();
    this._models.forEach((model) => model.dispose());
    this._models.clear();
  }
}
