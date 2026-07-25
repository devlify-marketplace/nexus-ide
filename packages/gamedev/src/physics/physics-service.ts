/**
 * @nexus/gamedev — Physics Service
 */

export interface RigidBody {
  id: string;
  massKg: number;
  isKinematic: boolean;
  gravityEnabled: boolean;
}

export class PhysicsService {
  private _bodies = new Map<string, RigidBody>();

  addRigidBody(massKg: number, isKinematic = false): RigidBody {
    const id = `body-${Date.now()}`;
    const body: RigidBody = { id, massKg, isKinematic, gravityEnabled: !isKinematic };
    this._bodies.set(id, body);
    return body;
  }

  stepSimulation(deltaSeconds: number): number {
    return this._bodies.size;
  }
}
