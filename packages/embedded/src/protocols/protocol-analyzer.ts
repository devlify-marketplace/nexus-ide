/**
 * @nexus/embedded — Protocol Analyzer
 */

export interface Packet {
  protocol: 'UART' | 'SPI' | 'I2C' | 'CAN' | 'BLE';
  payloadHex: string;
  timestamp: number;
}

export class ProtocolAnalyzer {
  inspectPackets(): Packet[] {
    return [
      { protocol: 'I2C', payloadHex: '0x3C 0x00 0xAF', timestamp: Date.now() },
      { protocol: 'UART', payloadHex: '0x48 0x45 0x4C 0x4C 0x4F', timestamp: Date.now() },
    ];
  }
}
