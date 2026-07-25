/**
 * @nexus/api — Dynamic Mock Server
 */

export interface MockRoute {
  path: string;
  method: string;
  statusCode: number;
  responseBody: string;
  delayMs?: number;
}

export class MockServer {
  private _routes = new Map<string, MockRoute>();

  registerMock(route: MockRoute): void {
    const key = `${route.method}:${route.path}`;
    this._routes.set(key, route);
  }

  handle(method: string, path: string): MockRoute | undefined {
    return this._routes.get(`${method}:${path}`);
  }
}
