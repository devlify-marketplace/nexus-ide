/**
 * @nexus/iot — Device Manager & Fleet Manager
 */

export interface IotDevice {
  deviceId: string;
  name: string;
  firmwareVersion: string;
  status: 'online' | 'offline';
}

export class DeviceManager {
  private _devices = new Map<string, IotDevice>();

  registerDevice(name: string, firmwareVersion = '1.0.0'): IotDevice {
    const deviceId = `iot-dev-${Date.now()}`;
    const dev: IotDevice = { deviceId, name, firmwareVersion, status: 'online' };
    this._devices.set(deviceId, dev);
    return dev;
  }

  getDevice(deviceId: string): IotDevice | undefined {
    return this._devices.get(deviceId);
  }
}
