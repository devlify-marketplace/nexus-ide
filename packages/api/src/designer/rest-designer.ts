/**
 * @nexus/api — REST API Designer
 */

export interface RestEndpoint {
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  summary: string;
  parameters: Array<{ name: string; in: 'path' | 'query'; required: boolean }>;
}

export class RestDesigner {
  generateExpressRoute(endpoint: RestEndpoint): string {
    return `app.${endpoint.method.toLowerCase()}('${endpoint.path}', (req, res) => {\n  // ${endpoint.summary}\n  res.json({ success: true });\n});`;
  }
}
