/**
 * @nexus/editor — Commands Subsystem
 */

import * as monaco from 'monaco-editor';

export interface ICommandContext {
  saveFile?: (uri: string) => Promise<void> | void;
  saveAsFile?: (uri: string) => Promise<void> | void;
  saveAllFiles?: () => Promise<void> | void;
}

export class CommandController {
  constructor() {}

  /** Executes an editing or system command in the editor */
  public executeCommand(
    editor: monaco.editor.IStandaloneCodeEditor,
    commandId: string,
    context?: ICommandContext
  ): void {
    const model = editor.getModel();
    if (!model) return;

    switch (commandId) {
      // Editing Commands
      case 'undo':
        editor.trigger('commands', 'undo', null);
        break;
      case 'redo':
        editor.trigger('commands', 'redo', null);
        break;
      case 'duplicateLine':
        editor.trigger('commands', 'editor.action.copyLinesDownAction', null);
        break;
      case 'deleteLine':
        editor.trigger('commands', 'editor.action.deleteLines', null);
        break;
      case 'moveLineUp':
        editor.trigger('commands', 'editor.action.moveLinesUpAction', null);
        break;
      case 'moveLineDown':
        editor.trigger('commands', 'editor.action.moveLinesDownAction', null);
        break;
      case 'joinLines':
        editor.trigger('commands', 'editor.action.joinLines', null);
        break;
      case 'insertLineAbove':
        editor.trigger('commands', 'editor.action.insertLineBefore', null);
        break;
      case 'insertLineBelow':
        editor.trigger('commands', 'editor.action.insertLineAfter', null);
        break;
      case 'selectAll':
        editor.trigger('commands', 'editor.action.selectAll', null);
        break;

      // File Commands
      case 'save':
        if (context?.saveFile) {
          context.saveFile(model.uri.toString());
        }
        break;
      case 'saveAs':
        if (context?.saveAsFile) {
          context.saveAsFile(model.uri.toString());
        }
        break;
      case 'saveAll':
        if (context?.saveAllFiles) {
          context.saveAllFiles();
        }
        break;

      default:
        console.warn(`[EditorCommands] Unknown command: ${commandId}`);
    }
  }
}
