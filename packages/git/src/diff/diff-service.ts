/**
 * @nexus/git — DiffService
 * Computes unified and structured diffs between working-tree, staged, and
 * committed versions of files using simple-git.
 */

import simpleGit, { SimpleGit } from 'simple-git';
import { Logger } from '../utils/logger';

export interface DiffLine {
  type: 'added' | 'removed' | 'context' | 'header';
  content: string;
  oldLineNo?: number;
  newLineNo?: number;
}

export interface FileDiff {
  /** Relative file path */
  filePath: string;
  /** Raw unified diff string */
  raw: string;
  /** Parsed line-by-line representation */
  lines: DiffLine[];
  /** Stats */
  additions: number;
  deletions: number;
  isBinary: boolean;
  isNew: boolean;
  isDeleted: boolean;
  isRenamed: boolean;
  oldFilePath?: string;
}

export class DiffService {
  private readonly _git: SimpleGit;
  private readonly _repoPath: string;

  constructor(repoPath: string) {
    this._repoPath = repoPath;
    this._git = simpleGit({ baseDir: repoPath });
    Logger.info('DiffService initialized', { repoPath });
  }

  // ─── Working tree diffs ───────────────────────────────────────────────────

  /** Diff of unstaged changes (working tree vs index). */
  async workingTree(filePath?: string): Promise<FileDiff[]> {
    const args = filePath ? ['--', filePath] : [];
    const raw = await this._git.diff(args);
    return this._parse(raw);
  }

  /** Diff of staged changes (index vs HEAD). */
  async staged(filePath?: string): Promise<FileDiff[]> {
    const args = filePath ? ['--cached', '--', filePath] : ['--cached'];
    const raw = await this._git.diff(args);
    return this._parse(raw);
  }

  // ─── Commit diffs ─────────────────────────────────────────────────────────

  /** Diff between two commits / refs (e.g., 'HEAD~1', 'HEAD'). */
  async between(refA: string, refB: string, filePath?: string): Promise<FileDiff[]> {
    const args: string[] = [refA, refB];
    if (filePath) args.push('--', filePath);
    const raw = await this._git.diff(args);
    return this._parse(raw);
  }

  /** Show diff introduced by a single commit. */
  async forCommit(hash: string): Promise<FileDiff[]> {
    const raw = await (this._git as any).raw(['show', hash, '--format=', '--patch']);
    return this._parse(raw);
  }

  // ─── Parsing ─────────────────────────────────────────────────────────────

  private _parse(rawDiff: string): FileDiff[] {
    if (!rawDiff.trim()) return [];

    const fileDiffs: FileDiff[] = [];
    // Split on "diff --git" headers
    const sections = rawDiff.split(/^(?=diff --git)/m).filter(Boolean);

    for (const section of sections) {
      const lines = section.split('\n');
      const headerLine = lines[0] ?? '';

      // Extract file paths from "diff --git a/foo b/foo"
      const pathMatch = headerLine.match(/^diff --git a\/(.+?) b\/(.+)$/);
      const aPath = pathMatch?.[1] ?? '';
      const bPath = pathMatch?.[2] ?? '';

      const isNew = lines.some((l) => l.startsWith('new file mode'));
      const isDeleted = lines.some((l) => l.startsWith('deleted file mode'));
      const isBinary = lines.some((l) => l.includes('Binary files'));
      const isRenamed = lines.some((l) => l.startsWith('rename '));
      const oldFilePath = isRenamed ? aPath : undefined;

      let additions = 0;
      let deletions = 0;
      const parsedLines: DiffLine[] = [];
      let oldNo = 0;
      let newNo = 0;

      for (const raw of lines) {
        if (raw.startsWith('@@')) {
          // @@ -oldStart,count +newStart,count @@
          const m = raw.match(/@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
          oldNo = m ? parseInt(m[1], 10) : 0;
          newNo = m ? parseInt(m[2], 10) : 0;
          parsedLines.push({ type: 'header', content: raw });
        } else if (raw.startsWith('+') && !raw.startsWith('+++')) {
          additions++;
          parsedLines.push({ type: 'added', content: raw.slice(1), newLineNo: newNo++ });
        } else if (raw.startsWith('-') && !raw.startsWith('---')) {
          deletions++;
          parsedLines.push({ type: 'removed', content: raw.slice(1), oldLineNo: oldNo++ });
        } else if (!raw.startsWith('\\') && !raw.startsWith('diff') && !raw.startsWith('index') &&
                   !raw.startsWith('---') && !raw.startsWith('+++') && !raw.startsWith('new ') &&
                   !raw.startsWith('deleted') && !raw.startsWith('rename') && !raw.startsWith('Binary')) {
          parsedLines.push({ type: 'context', content: raw, oldLineNo: oldNo++, newLineNo: newNo++ });
        }
      }

      fileDiffs.push({
        filePath: bPath || aPath,
        raw: section,
        lines: parsedLines,
        additions,
        deletions,
        isBinary,
        isNew,
        isDeleted,
        isRenamed,
        oldFilePath,
      });
    }

    Logger.info('DiffService: parsed diff', { files: fileDiffs.length });
    return fileDiffs;
  }
}
