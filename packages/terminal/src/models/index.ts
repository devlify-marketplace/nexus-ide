/**
 * @nexus/terminal — Core Models
 *
 * Domain models for shells, processes, tasks, and terminal sessions.
 */

export type Platform = 'win32' | 'darwin' | 'linux';

export interface IEnvironment {
  [key: string]: string | undefined;
}

export interface IShellProfile {
  id: string;
  name: string;
  executable: string;
  args?: string[];
  env?: IEnvironment;
  isDefault?: boolean;
}

export interface IProcessOptions {
  cwd?: string;
  env?: IEnvironment;
  args?: string[];
  shell?: string | boolean;
}

export interface IProcessResult {
  pid: number;
  exitCode: number | null;
  signal: string | null;
}

export interface ITerminalDimensions {
  cols: number;
  rows: number;
}

export interface ITerminalSessionOptions {
  name?: string;
  cwd?: string;
  env?: IEnvironment;
  shell?: string;
  args?: string[];
  cols?: number;
  rows?: number;
}

export interface ITaskConfig {
  id: string;
  name: string;
  command: string;
  args?: string[];
  cwd?: string;
  env?: IEnvironment;
  group?: 'build' | 'test' | 'run' | 'clean' | 'none';
  isBackground?: boolean;
}

export interface ITerminalTheme {
  foreground?: string;
  background?: string;
  cursor?: string;
  cursorAccent?: string;
  selection?: string;
  black?: string;
  red?: string;
  green?: string;
  yellow?: string;
  blue?: string;
  magenta?: string;
  cyan?: string;
  white?: string;
  brightBlack?: string;
  brightRed?: string;
  brightGreen?: string;
  brightYellow?: string;
  brightBlue?: string;
  brightMagenta?: string;
  brightCyan?: string;
  brightWhite?: string;
}

export interface ITerminalSettings {
  fontSize: number;
  fontFamily: string;
  cursorStyle: 'block' | 'underline' | 'bar';
  cursorBlink: boolean;
  theme: ITerminalTheme;
  scrollback: number;
}
