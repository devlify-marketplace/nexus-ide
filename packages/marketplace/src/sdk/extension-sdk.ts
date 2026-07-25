/**
 * @nexus/marketplace — Extension SDK Surface
 */

export interface NexusExtensionApi {
  version: string;
  registerCommand(commandId: string, handler: Function): void;
  showNotification(message: string): void;
}

export class ExtensionSdk {
  private _commands = new Map<string, Function>();

  getApi(): NexusExtensionApi {
    return {
      version: '1.0.0',
      registerCommand: (cmd, fn) => this._commands.set(cmd, fn),
      showNotification: (msg) => console.log(`[SDK Notification] ${msg}`),
    };
  }

  executeCommand(commandId: string, ...args: any[]): any {
    const fn = this._commands.get(commandId);
    if (!fn) throw new Error(`Command ${commandId} not registered in SDK`);
    return fn(...args);
  }
}
