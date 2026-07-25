/**
 * @nexus/api — Phase 19 Integration Tests
 */

import {
  ApiStudio,
  RestDesigner,
  GraphqlStudio,
  GrpcStudio,
  WebsocketStudio,
  MockServer,
  DocGenerator,
  GatewayManager,
  MicroservicesDesigner,
  AiApiService,
} from '../packages/api/src';

describe('Phase 19: API Studio, Microservices Designer & GraphQL Platform', () => {
  it('should create and execute requests in API Studio', async () => {
    const studio = new ApiStudio();
    const req = studio.createRequest({
      name: 'Get Users',
      protocol: 'REST',
      method: 'GET',
      url: 'https://api.nexus.dev/v1/users',
      headers: { Authorization: 'Bearer token-123' },
    });

    expect(req.id).toBeDefined();
    const resp = await studio.executeRequest(req.id);
    expect(resp.statusCode).toBe(200);
    expect(resp.body).toContain('Response from https://api.nexus.dev/v1/users');
  });

  it('should design REST endpoints and generate Express router code', () => {
    const rest = new RestDesigner();
    const code = rest.generateExpressRoute({
      path: '/api/v1/orders',
      method: 'GET',
      summary: 'List user orders',
      parameters: [{ name: 'limit', in: 'query', required: false }],
    });

    expect(code).toContain('app.get(\'/api/v1/orders\'');
    expect(code).toContain('res.json({ success: true })');
  });

  it('should build GraphQL SDL schemas and Query strings', () => {
    const gql = new GraphqlStudio();
    const schema = gql.generateSdlSchema('Product', [
      { name: 'id', type: 'ID!' },
      { name: 'price', type: 'Float!' },
    ]);
    expect(schema).toContain('type Product');
    expect(schema).toContain('price: Float!');

    const query = gql.generateQueryBuilder('Product', ['id', 'price']);
    expect(query).toContain('query GetProduct');
  });

  it('should generate gRPC proto definitions', () => {
    const grpc = new GrpcStudio();
    const proto = grpc.generateProtoFile('UserService', 'GetUser', 'UserRequest', 'UserResponse');
    expect(proto).toContain('service UserService');
    expect(proto).toContain('rpc GetUser (UserRequest) returns (UserResponse)');
  });

  it('should log and inspect WebSocket event streams', () => {
    const ws = new WebsocketStudio();
    ws.recordMessage('user:connected', { userId: 'usr-1' });
    expect(ws.getHistory().length).toBe(1);
    expect(ws.getHistory()[0].event).toBe('user:connected');
  });

  it('should register and serve dynamic mock server responses', () => {
    const mock = new MockServer();
    mock.registerMock({
      path: '/v1/status',
      method: 'GET',
      statusCode: 200,
      responseBody: '{"status": "ok"}',
    });

    const route = mock.handle('GET', '/v1/status');
    expect(route).toBeDefined();
    expect(route?.responseBody).toContain('ok');
  });

  it('should generate OpenAPI 3.1 specification documents', () => {
    const docGen = new DocGenerator();
    const spec = docGen.generateOpenApiSpec('Nexus API', '1.0.0');
    expect(spec).toContain('3.1.0');
    expect(spec).toContain('Nexus API');
  });

  it('should manage API Gateway routing and rate limiting', () => {
    const gtw = new GatewayManager();
    const r = gtw.addRoute('/users/*', 'http://user-service:8080', 5000);
    expect(r.id).toBeDefined();
    expect(gtw.listRoutes().length).toBe(1);
  });

  it('should design microservices dependencies and topology graph', () => {
    const ms = new MicroservicesDesigner();
    ms.addService('auth-service', 'NestJS');
    ms.addService('order-service', 'FastAPI', ['auth-service']);

    const topo = ms.getTopology();
    expect(topo.length).toBe(2);
    expect(topo.find(s => s.name === 'order-service')?.dependencies).toContain('auth-service');
  });

  it('should convert REST routes to GraphQL using AI API assistant', () => {
    const aiApi = new AiApiService();
    const gql = aiApi.convertRestToGraphql('app.get(\'/users\')');
    expect(gql).toContain('type Query');
    expect(gql).toContain('getUsers');
  });
});
