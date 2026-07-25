/**
 * @nexus/api — API Gateway Manager
 */

export interface GatewayRoute {
  id: string;
  pathPattern: string;
  targetServiceUrl: string;
  rateLimitPerMin: number;
}

export class GatewayManager {
  private _routes: GatewayRoute[] = [];

  addRoute(pathPattern: string, targetServiceUrl: string, rateLimitPerMin = 1000): GatewayRoute {
    const route: GatewayRoute = {
      id: `gtw-${Date.now()}`,
      pathPattern,
      targetServiceUrl,
      rateLimitPerMin,
    };
    this._routes.push(route);
    return route;
  }

  listRoutes(): GatewayRoute[] {
    return [...this._routes];
  }
}
