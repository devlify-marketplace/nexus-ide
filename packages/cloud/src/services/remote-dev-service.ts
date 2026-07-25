/**
 * @nexus/cloud — Remote Development Service
 */

import { RemoteConnector } from '../remote/remote-connector';
import { RemoteHostInfo } from '../models/remote';

export class RemoteDevelopmentService {
  constructor(private readonly remoteConnector: RemoteConnector) {}

  async connectHost(host: RemoteHostInfo): Promise<boolean> {
    return this.remoteConnector.connect(host);
  }

  disconnectHost(hostId: string): void {
    this.remoteConnector.disconnect(hostId);
  }

  async runCommand(hostId: string, cmd: string): Promise<{ stdout: string; stderr: string; exitCode: number }> {
    return this.remoteConnector.executeCommand(hostId, cmd);
  }

  async writeFile(hostId: string, filePath: string, content: string): Promise<void> {
    return this.remoteConnector.remoteFsWrite(hostId, filePath, content);
  }

  async readFile(hostId: string, filePath: string): Promise<string> {
    return this.remoteConnector.remoteFsRead(hostId, filePath);
  }

  async startTerminal(
    hostId: string,
    cols?: number,
    rows?: number
  ): Promise<{ write: (data: string) => void; onData: (cb: (data: string) => void) => void; resize: (cols: number, rows: number) => void }> {
    return this.remoteConnector.createTerminalSession(hostId, cols, rows);
  }
}
