/**
 * @nexus/collaboration — Knowledge Graph
 */

export interface GraphNode {
  id: string;
  label: string;
  type: 'SourceCode' | 'Task' | 'PullRequest' | 'Developer' | 'Deployment';
}

export interface GraphEdge {
  fromId: string;
  toId: string;
  relation: 'IMPLEMENTS' | 'AUTHORED_BY' | 'DEPLOYS' | 'DOCUMENTS';
}

export class KnowledgeGraph {
  private _nodes = new Map<string, GraphNode>();
  private _edges: GraphEdge[] = [];

  addNode(label: string, type: GraphNode['type']): GraphNode {
    const id = `node-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const node: GraphNode = { id, label, type };
    this._nodes.set(id, node);
    return node;
  }

  addEdge(fromId: string, toId: string, relation: GraphEdge['relation']): void {
    this._edges.push({ fromId, toId, relation });
  }

  queryRelated(nodeId: string): { nodes: GraphNode[]; edges: GraphEdge[] } {
    const edges = this._edges.filter(e => e.fromId === nodeId || e.toId === nodeId);
    const relatedIds = new Set(edges.flatMap(e => [e.fromId, e.toId]));
    const nodes = Array.from(relatedIds).map(id => this._nodes.get(id)!).filter(Boolean);
    return { nodes, edges };
  }
}
