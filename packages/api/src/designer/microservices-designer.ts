/**
 * @nexus/api — Microservices Designer
 */

export interface MicroserviceNode {
  name: string;
  framework: 'NestJS' | 'FastAPI' | 'SpringBoot' | 'GoFiber';
  dependencies: string[];
}

export class MicroservicesDesigner {
  private _nodes = new Map<string, MicroserviceNode>();

  addService(name: string, framework: 'NestJS' | 'FastAPI' | 'SpringBoot' | 'GoFiber', dependencies: string[] = []): MicroserviceNode {
    const node: MicroserviceNode = { name, framework, dependencies };
    this._nodes.set(name, node);
    return node;
  }

  getTopology(): MicroserviceNode[] {
    return Array.from(this._nodes.values());
  }
}
