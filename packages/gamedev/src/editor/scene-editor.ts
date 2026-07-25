/**
 * @nexus/gamedev — 3D Scene Editor
 */

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface GameObject {
  id: string;
  name: string;
  position: Vector3;
  rotation: Vector3;
  scale: Vector3;
}

export class SceneEditor {
  private _objects = new Map<string, GameObject>();

  createObject(name: string, position: Vector3 = { x: 0, y: 0, z: 0 }): GameObject {
    const id = `obj-${Date.now()}`;
    const obj: GameObject = {
      id,
      name,
      position,
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
    };
    this._objects.set(id, obj);
    return obj;
  }

  getObject(id: string): GameObject | undefined {
    return this._objects.get(id);
  }

  listObjects(): GameObject[] {
    return Array.from(this._objects.values());
  }
}
