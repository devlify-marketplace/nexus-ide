/**
 * @nexus/mobile — Emulator Manager
 */

export interface VirtualDevice {
  id: string;
  name: string;
  platform: 'Android' | 'iOS';
  state: 'booted' | 'shutdown';
  batteryPercent: number;
}

export class EmulatorManager {
  private _devices: VirtualDevice[] = [
    { id: 'emu-avd-pixel7', name: 'Pixel 7 API 34', platform: 'Android', state: 'shutdown', batteryPercent: 100 },
    { id: 'sim-iphone15', name: 'iPhone 15 Pro', platform: 'iOS', state: 'shutdown', batteryPercent: 100 },
  ];

  listEmulators(): VirtualDevice[] {
    return [...this._devices];
  }

  bootEmulator(id: string): boolean {
    const d = this._devices.find(x => x.id === id);
    if (!d) return false;
    d.state = 'booted';
    return true;
  }

  setBattery(id: string, percent: number): void {
    const d = this._devices.find(x => x.id === id);
    if (d) d.batteryPercent = Math.max(0, Math.min(100, percent));
  }
}
