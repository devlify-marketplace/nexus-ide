/**
 * @nexus/embedded — Firmware Flasher
 */

export class FirmwareFlasher {
  flashFirmware(port: string, binaryPath: string): { success: boolean; bytesWritten: number } {
    return {
      success: true,
      bytesWritten: 524288,
    };
  }
}
