/**
 * @nexus/editor — Minimap Subsystem
 */

import * as monaco from 'monaco-editor';

export class MinimapController {
  constructor() {}

  /** Toggles the minimap visibility on an editor instance */
  public toggleMinimap(editor: monaco.editor.IStandaloneCodeEditor, enabled: boolean): void {
    editor.updateOptions({
      minimap: {
        enabled,
      },
    });
  }

  /** Configures the minimap width and layout options */
  public configureMinimap(
    editor: monaco.editor.IStandaloneCodeEditor, 
    options: { width?: number; showSlider?: 'always' | 'mouseover' }
  ): void {
    editor.updateOptions({
      minimap: {
        maxColumn: options.width,
        showSlider: options.showSlider,
      },
    });
  }
}
