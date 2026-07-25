/**
 * @nexus/digital-twin — Digital Twin Simulator
 */

export interface EquipmentTwin {
  id: string;
  name: string;
  type: 'RoboticArm' | 'CNC_Machine' | 'ConveyorBelt' | 'Turbine';
  operatingStatus: 'NORMAL' | 'WARNING' | 'CRITICAL';
}

export class TwinSimulator {
  private _twins = new Map<string, EquipmentTwin>();

  registerTwin(name: string, type: EquipmentTwin['type']): EquipmentTwin {
    const id = `dt-${Date.now()}`;
    const twin: EquipmentTwin = { id, name, type, operatingStatus: 'NORMAL' };
    this._twins.set(id, twin);
    return twin;
  }

  getTwin(id: string): EquipmentTwin | undefined {
    return this._twins.get(id);
  }
}
