/**
 * @nexus/cloud-platform — Kubernetes Studio
 */

export interface K8sPod {
  name: string;
  namespace: string;
  status: 'Running' | 'Pending' | 'Failed';
  restarts: number;
}

export class K8sStudio {
  private _pods: K8sPod[] = [
    { name: 'api-service-7d8b-94k2', namespace: 'production', status: 'Running', restarts: 0 },
    { name: 'worker-node-88f-12aa', namespace: 'production', status: 'Running', restarts: 1 },
  ];

  listPods(namespace = 'production'): K8sPod[] {
    return this._pods.filter(p => p.namespace === namespace);
  }
}
