/**
 * @nexus/plugins — SDK: Commands API
 *
 * Plugins can register named commands, keyboard shortcuts, and
 * Command Palette contributions.
 */

import type { PermissionEngine } from '../permissions/permission-engine';

export interface ICommandHandler {
  (...args: unknown[]): unknown | Promise<unknown>;
}

export interface ICommandRegistration {
  command: string;
  title: string;
  category?: string;
  handler: ICommandHandler;
}

export interface ICommandsAPI {
  /** Register a command with a handler. Returns a dispose function. */
  registerCommand(registration: ICommandRegistration): () => void;
  /** Execute a registered command by ID. */
  executeCommand<T>(command: string, ...args: unknown[]): Promise<T>;
  /** Get all registered commands visible to this plugin. */
  getCommands(): ICommandRegistration[];
}

export class CommandsAPIImpl implements ICommandsAPI {
  private readonly _pluginId: string;
  private readonly _permissions: PermissionEngine;
  private readonly _commands: Map<string, ICommandRegistration> = new Map();

  constructor(pluginId: string, permissions: PermissionEngine) {
    this._pluginId = pluginId;
    this._permissions = permissions;
  }

  registerCommand(registration: ICommandRegistration): () => void {
    if (!this._permissions.check(this._pluginId, 'editor.commands')) {
      throw new Error(`Plugin '${this._pluginId}' lacks permission: editor.commands`);
    }
    this._commands.set(registration.command, registration);
    return () => { this._commands.delete(registration.command); };
  }

  async executeCommand<T>(command: string, ...args: unknown[]): Promise<T> {
    const reg = this._commands.get(command);
    if (!reg) {
      throw new Error(`Command '${command}' is not registered`);
    }
    return reg.handler(...args) as Promise<T>;
  }

  getCommands(): ICommandRegistration[] {
    return [...this._commands.values()];
  }
}
