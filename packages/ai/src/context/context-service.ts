// src/context/context-service.ts
import { Logger } from '../utils/logger';

/**
 * ContextService – gathers workspace information to enrich AI prompts.
 * In a full implementation it would query the IDE for open files, git status,
 * diagnostics, terminal output, etc. Here we provide a mocked structure.
 */
export class ContextService {
  constructor() {
    Logger.info('ContextService initialized');
  }

  /** Build a context object from optional metadata */
  async build(metadata: Record<string, any> = {}): Promise<Record<string, any>> {
    // Placeholder: return a static context. Real implementation would be async and heavy.
    const context = {
      openFiles: metadata.openFiles || [],
      activeFile: metadata.activeFile || null,
      recentEdits: metadata.recentEdits || [],
      gitStatus: metadata.gitStatus || null,
      diagnostics: metadata.diagnostics || [],
      terminalOutput: metadata.terminalOutput || ''
    };
    Logger.info('Context built', { contextKeys: Object.keys(context) });
    return context;
  }
}
