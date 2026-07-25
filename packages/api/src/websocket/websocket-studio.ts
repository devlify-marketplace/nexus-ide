/**
 * @nexus/api — WebSocket Studio
 */

export class WebsocketStudio {
  private _messages: Array<{ event: string; payload: unknown; timestamp: number }> = [];

  recordMessage(event: string, payload: unknown): void {
    this._messages.push({ event, payload, timestamp: Date.now() });
  }

  getHistory() {
    return [...this._messages];
  }
}
