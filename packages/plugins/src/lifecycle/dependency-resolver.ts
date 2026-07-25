/**
 * @nexus/plugins — Dependency Resolver
 *
 * Topological sort for plugin activation order.
 * Detects circular dependencies and ensures safe load ordering.
 */

import type { IPluginManifest } from '../models/plugin-manifest';

export interface IDependencyGraph {
  order: string[];
  missing: string[];
  circular: string[][];
}

export class DependencyResolver {
  /**
   * Given a list of manifests, compute the activation order.
   * Plugins with no dependencies are activated first.
   * Returns missing and circular dependency info.
   */
  resolve(manifests: IPluginManifest[]): IDependencyGraph {
    const byId = new Map<string, IPluginManifest>(manifests.map(m => [m.id, m]));
    const missing: string[] = [];
    const circular: string[][] = [];
    const order: string[] = [];

    // Validate declared dependencies exist
    for (const m of manifests) {
      for (const dep of m.dependencies ?? []) {
        if (!byId.has(dep)) {
          missing.push(`${m.id} requires '${dep}' which is not installed`);
        }
      }
    }

    // Kahn's algorithm for topological sort
    const inDegree = new Map<string, number>();
    const adjList = new Map<string, string[]>();

    for (const m of manifests) {
      inDegree.set(m.id, 0);
      adjList.set(m.id, []);
    }

    for (const m of manifests) {
      for (const dep of m.dependencies ?? []) {
        if (!byId.has(dep)) continue; // skip missing (already reported)
        adjList.get(dep)!.push(m.id);
        inDegree.set(m.id, (inDegree.get(m.id) ?? 0) + 1);
      }
    }

    const queue = [...inDegree.entries()]
      .filter(([, deg]) => deg === 0)
      .map(([id]) => id);

    while (queue.length > 0) {
      const id = queue.shift()!;
      order.push(id);
      for (const dependent of adjList.get(id) ?? []) {
        const newDeg = (inDegree.get(dependent) ?? 1) - 1;
        inDegree.set(dependent, newDeg);
        if (newDeg === 0) {
          queue.push(dependent);
        }
      }
    }

    // Any nodes not in `order` are part of a cycle
    const remaining = manifests.map(m => m.id).filter(id => !order.includes(id));
    if (remaining.length > 0) {
      circular.push(remaining);
    }

    return { order, missing, circular };
  }
}
