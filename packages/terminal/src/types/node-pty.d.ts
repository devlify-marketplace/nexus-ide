// Type stub for node-pty — replace with @types/node-pty if/when it becomes available.
declare module 'node-pty' {
  export interface IPtyForkOptions {
    name?: string;
    cols?: number;
    rows?: number;
    cwd?: string;
    env?: Record<string, string>;
    useConpty?: boolean;
    [key: string]: any;
  }
  export interface IPty {
    readonly pid: number;
    readonly cols: number;
    readonly rows: number;
    write(data: string): void;
    resize(cols: number, rows: number): void;
    kill(signal?: string): void;
    onData(listener: (data: string) => void): void;
    onExit(listener: (exitInfo: { exitCode: number; signal?: number }) => void): void;
  }
  export function spawn(file: string, args: string[], options: IPtyForkOptions): IPty;
}
