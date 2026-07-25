/**
 * @nexus/embedded — Embedded Service
 */

export type TargetBoard = 'ESP32' | 'STM32' | 'ArduinoUno' | 'RP2040' | 'NordicnRF52';

export interface EmbeddedProject {
  id: string;
  name: string;
  targetBoard: TargetBoard;
  framework: 'Arduino' | 'STM32Cube' | 'ESP-IDF';
}

export class EmbeddedService {
  createProject(name: string, targetBoard: TargetBoard): EmbeddedProject {
    return {
      id: `emb-${Date.now()}`,
      name,
      targetBoard,
      framework: targetBoard === 'ESP32' ? 'ESP-IDF' : 'Arduino',
    };
  }
}
