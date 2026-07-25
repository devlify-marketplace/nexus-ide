/**
 * @nexus/os — Context Intelligence
 */

export interface ActiveContext {
  openFile: string;
  gitBranch: string;
  activeLine: number;
  focusedSymbol: string;
}

export class ContextIntelligence {
  captureCurrentContext(openFile: string, gitBranch: string): ActiveContext {
    return {
      openFile,
      gitBranch,
      activeLine: 42,
      focusedSymbol: 'OsLayerKernel',
    };
  }
}
