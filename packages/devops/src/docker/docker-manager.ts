/**
 * @nexus/devops — Docker Manager
 */

export interface DockerContainer {
  id: string;
  name: string;
  image: string;
  status: 'running' | 'exited' | 'paused';
}

export class DockerManager {
  private _containers: DockerContainer[] = [
    { id: 'cnt-1', name: 'redis-cache', image: 'redis:alpine', status: 'running' },
    { id: 'cnt-2', name: 'postgres-db', image: 'postgres:15', status: 'running' },
  ];

  listContainers(): DockerContainer[] {
    return [...this._containers];
  }

  startContainer(id: string): boolean {
    const c = this._containers.find(x => x.id === id);
    if (!c) return false;
    c.status = 'running';
    return true;
  }

  stopContainer(id: string): boolean {
    const c = this._containers.find(x => x.id === id);
    if (!c) return false;
    c.status = 'exited';
    return true;
  }
}
