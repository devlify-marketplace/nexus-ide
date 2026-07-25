/**
 * @nexus/debugger — NodeAdapter
 * Spawns the Node.js DAP adapter (vscode-node-debug2 / node --inspect).
 * Produces a DebugConfiguration ready for DebugService.start().
 */

import { DebugConfiguration } from '../models/debugger';
import { join } from 'path';

export interface NodeLaunchOptions {
  program: string;
  args?: string[];
  cwd?: string;
  env?: Record<string, string>;
  stopOnEntry?: boolean;
  /** Port for the V8 inspector (default: 9229) */
  inspectPort?: number;
}

export interface NodeAttachOptions {
  port?: number;
  host?: string;
}

/**
 * NodeAdapter — factory for Node.js debug configurations.
 *
 * In a full IDE integration the adapter executable would be bundled with the
 * editor. Here we point at `node` itself because we use the built-in
 * `--inspect-brk` flag to expose the V8 inspector protocol, then a small
 * DAP-over-inspector bridge handles the DAP wire format.
 */
export class NodeAdapter {
  /** Resolve the path to the js-debug adapter shipped with VS Code or installed locally. */
  static resolveAdapterPath(): string {
    // 1. Prefer locally installed @vscode/debugadapter
    try {
      const pkg = require.resolve('js-debug/src/dapDebugServer', { paths: [process.cwd()] });
      return pkg;
    } catch {
      // 2. Fallback: use Node's built-in inspector via --inspect-brk + bridge
      return 'node';
    }
  }

  /** Build a "launch" DebugConfiguration for a Node.js program. */
  static launch(opts: NodeLaunchOptions): DebugConfiguration {
    const port = opts.inspectPort ?? 9229;
    const adapterPath = NodeAdapter.resolveAdapterPath();
    return {
      name: `Node: ${opts.program}`,
      type: 'node',
      request: 'launch',
      program: opts.program,
      args: opts.args ?? [],
      cwd: opts.cwd ?? process.cwd(),
      env: {
        ...process.env as Record<string, string>,
        ...opts.env,
        NODE_OPTIONS: `--inspect-brk=${port}`,
      },
      stopOnEntry: opts.stopOnEntry ?? false,
      adapterPath,
      adapterArgs: adapterPath !== 'node' ? [`--port=${port}`] : [],
      // Pass port for any adapter that needs it
      port,
    };
  }

  /** Build an "attach" DebugConfiguration to connect to a running Node process. */
  static attach(opts: NodeAttachOptions = {}): DebugConfiguration {
    return {
      name: 'Node: Attach',
      type: 'node',
      request: 'attach',
      port: opts.port ?? 9229,
      host: opts.host ?? 'localhost',
      adapterPath: NodeAdapter.resolveAdapterPath(),
    };
  }
}
