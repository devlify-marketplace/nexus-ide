// src/tools/tool-service.ts
import { Logger } from '../utils/logger';
import { exec } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';

/**
 * ToolService – executes generic AI‑requested tool actions.
 * Supports a minimal set of operations required for Phase 10.
 */
export class ToolService {
  constructor() {
    Logger.info('ToolService initialized');
  }

  /** Dispatch a tool call by name with arguments */
  async execute(name: string, args: Record<string, any>): Promise<any> {
    Logger.info('ToolService execute', { name, args });
    switch (name) {
      case 'readFile':
        return this.readFile(args.path);
      case 'writeFile':
        return this.writeFile(args.path, args.content);
      case 'searchFiles':
        return this.searchFiles(args.pattern, args.cwd);
      case 'runCommand':
        return this.runCommand(args.command, args.cwd);
      case 'createFile':
        return this.createFile(args.path, args.content ?? '');
      case 'deleteFile':
        return this.deleteFile(args.path);
      case 'renameFile':
        return this.renameFile(args.oldPath, args.newPath);
      default:
        throw new Error(`Unsupported tool: ${name}`);
    }
  }

  private async readFile(filePath: string): Promise<string> {
    const abs = path.resolve(filePath);
    const data = await fs.readFile(abs, 'utf-8');
    return data;
  }

  private async writeFile(filePath: string, content: string): Promise<void> {
    const abs = path.resolve(filePath);
    await fs.writeFile(abs, content, 'utf-8');
  }

  private async createFile(filePath: string, content: string): Promise<void> {
    const abs = path.resolve(filePath);
    await fs.mkdir(path.dirname(abs), { recursive: true });
    await fs.writeFile(abs, content, { flag: 'wx' });
  }

  private async deleteFile(filePath: string): Promise<void> {
    const abs = path.resolve(filePath);
    await fs.unlink(abs);
  }

  private async renameFile(oldPath: string, newPath: string): Promise<void> {
    const oldAbs = path.resolve(oldPath);
    const newAbs = path.resolve(newPath);
    await fs.mkdir(path.dirname(newAbs), { recursive: true });
    await fs.rename(oldAbs, newAbs);
  }

  private async searchFiles(pattern: string, cwd: string = process.cwd()): Promise<string[]> {
    // Very naive glob implementation using Node's built‑in RegExp conversion
    const regex = new RegExp(pattern.replace(/\*/g, '.*'));
    const results: string[] = [];
    const walk = async (dir: string) => {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          await walk(full);
        } else if (regex.test(entry.name)) {
          results.push(full);
        }
      }
    };
    await walk(cwd);
    return results;
  }

  private runCommand(command: string, cwd?: string): Promise<{ stdout: string; stderr: string }> {
    return new Promise((resolve, reject) => {
+      Logger.info('Executing command', { command, cwd });
      exec(command, { cwd }, (error, stdout, stderr) => {
        if (error) {
+          Logger.error('Command execution failed', { error, stderr });
          reject(error);
          return;
        }
+        Logger.info('Command executed', { stdout: stdout.slice(0, 200) });
        resolve({ stdout, stderr });
      });
    });
  }
}
