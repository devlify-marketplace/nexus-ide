/**
 * @nexus/debugger — Core Models
 */

export interface DebugConfiguration {
  /** Unique identifier for the configuration */
  name: string;
  /** Type of debugger (node, python, java, etc.) */
  type: string;
  /** Request type: launch or attach */
  request: 'launch' | 'attach';
  /** Program to debug (absolute path) */
  program?: string;
  /** Arguments passed to the program */
  args?: string[];
  /** Working directory */
  cwd?: string;
  /** Environment variables */
  env?: Record<string, string>;
  /** Optional path to the debug adapter executable */
  adapterPath?: string;
  /** Optional arguments for the adapter */
  adapterArgs?: string[];
  /** Additional adapter‑specific options */
  [key: string]: any;
}

export interface Breakpoint {
  id: string;
  source: string; // file path
  line: number;
  column?: number;
  condition?: string;
  logMessage?: string;
  enabled: boolean;
}

export interface Variable {
  name: string;
  value: string;
  type?: string;
  variablesReference?: number; // for complex objects
}

export interface StackFrame {
  id: number;
  name: string;
  source: string;
  line: number;
  column: number;
}

export interface Thread {
  id: number;
  name: string;
}

export interface DebugSessionInfo {
  id: string;
  configuration: DebugConfiguration;
  state: 'running' | 'stopped' | 'terminated' | 'errored';
  threads: Thread[];
  currentThreadId?: number;
}
