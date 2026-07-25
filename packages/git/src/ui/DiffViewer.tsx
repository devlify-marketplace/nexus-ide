/**
 * @nexus/git — UI: DiffViewer
 * Side-by-side and unified diff visualizer for file changes.
 */

import React, { useState } from 'react';
import { FileDiff, DiffLine } from '../diff/diff-service';

// ─── Styles ───────────────────────────────────────────────────────────────────

const s: Record<string, any> = {
  root: {
    display: 'flex', flexDirection: 'column', height: '100%',
    background: '#13131a', color: '#cdd6f4',
    fontFamily: '"Cascadia Code", "Fira Code", monospace', fontSize: '12px',
  },
  toolbar: {
    display: 'flex', alignItems: 'center', gap: '8px',
    padding: '6px 12px', background: '#1c1c28',
    borderBottom: '1px solid #2a2a3a', flexShrink: 0,
  },
  toggleBtn: (active: boolean): React.CSSProperties => ({
    padding: '3px 10px', borderRadius: '4px', border: 'none', cursor: 'pointer',
    background: active ? '#7c6af7' : '#252535', color: active ? '#fff' : '#888',
    fontSize: '11px', transition: 'background 0.15s',
  }),
  fileList: {
    display: 'flex', gap: '0', borderBottom: '1px solid #2a2a3a',
    overflowX: 'auto', flexShrink: 0, background: '#0d0d14',
  },
  fileTab: (active: boolean): React.CSSProperties => ({
    padding: '5px 14px', cursor: 'pointer', whiteSpace: 'nowrap', fontSize: '11px',
    borderBottom: active ? '2px solid #7c6af7' : '2px solid transparent',
    color: active ? '#cdd6f4' : '#585b70',
    background: 'none', border: 'none',
    transition: 'color 0.15s',
  }),
  diffArea: { flex: 1, overflow: 'auto' },
  lineRow: (type: DiffLine['type']): React.CSSProperties => ({
    display: 'flex', minHeight: '18px',
    background: type === 'added' ? '#1a2f1a' : type === 'removed' ? '#2f1a1a' : type === 'header' ? '#1a1a2f' : 'transparent',
  }),
  lineNo: (type: DiffLine['type']): React.CSSProperties => ({
    minWidth: '44px', padding: '0 6px', textAlign: 'right',
    color: type === 'added' ? '#a6e3a1' : type === 'removed' ? '#f38ba8' : '#585b70',
    background: type === 'added' ? '#0d1f0d' : type === 'removed' ? '#1f0d0d' : '#0a0a12',
    userSelect: 'none', fontSize: '11px', lineHeight: '18px',
  }),
  lineContent: (type: DiffLine['type']): React.CSSProperties => ({
    flex: 1, padding: '0 6px', whiteSpace: 'pre', lineHeight: '18px',
    color: type === 'added' ? '#a6e3a1' : type === 'removed' ? '#f38ba8' : type === 'header' ? '#89b4fa' : '#cdd6f4',
  }),
  linePrefix: (type: DiffLine['type']): React.CSSProperties => ({
    minWidth: '14px', padding: '0 2px', textAlign: 'center', lineHeight: '18px',
    color: type === 'added' ? '#a6e3a1' : type === 'removed' ? '#f38ba8' : '#585b70',
    userSelect: 'none',
  }),
  stats: { display: 'flex', gap: '12px', marginLeft: 'auto', fontSize: '11px' },
  added:   { color: '#a6e3a1' },
  removed: { color: '#f38ba8' },
  empty: { padding: '24px', color: '#585b70', textAlign: 'center' },
};

// ─── Props & Component ────────────────────────────────────────────────────────

export interface DiffViewerProps {
  diffs?: FileDiff[];
  mode?: 'unified' | 'split';
  className?: string;
}

export const DiffViewer: React.FC<DiffViewerProps> = ({
  diffs = [], mode: initialMode = 'unified', className,
}) => {
  const [mode, setMode] = useState<'unified' | 'split'>(initialMode);
  const [activeFile, setActiveFile] = useState<string>(diffs[0]?.filePath ?? '');

  const fileDiff = diffs.find((d) => d.filePath === activeFile);
  const totalAdditions = diffs.reduce((a, d) => a + d.additions, 0);
  const totalDeletions = diffs.reduce((a, d) => a + d.deletions, 0);

  return (
    <div style={s.root} className={className}>
      {/* Toolbar */}
      <div style={s.toolbar}>
        <span style={{ fontWeight: 700, color: '#7c6af7' }}>DIFF</span>
        <button style={s.toggleBtn(mode === 'unified')} onClick={() => setMode('unified')}>Unified</button>
        <button style={s.toggleBtn(mode === 'split')}   onClick={() => setMode('split')}>Split</button>
        <div style={s.stats}>
          <span style={s.added}>+{totalAdditions}</span>
          <span style={s.removed}>−{totalDeletions}</span>
          <span style={{ color: '#585b70' }}>{diffs.length} file{diffs.length !== 1 ? 's' : ''}</span>
        </div>
      </div>

      {/* File tabs */}
      {diffs.length > 1 && (
        <div style={s.fileList}>
          {diffs.map((d) => (
            <button key={d.filePath} style={s.fileTab(d.filePath === activeFile)}
              onClick={() => setActiveFile(d.filePath)}>
              {d.isNew ? '🆕 ' : d.isDeleted ? '🗑 ' : d.isRenamed ? '✏️ ' : ''}
              {d.filePath.split('/').pop()}
              <span style={{ color: '#585b70', marginLeft: '4px' }}>
                +{d.additions} −{d.deletions}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Diff content */}
      <div style={s.diffArea}>
        {!fileDiff
          ? <div style={s.empty}>No diff to display</div>
          : fileDiff.isBinary
            ? <div style={s.empty}>Binary file — no diff available</div>
            : mode === 'unified'
              ? <UnifiedView lines={fileDiff.lines} />
              : <SplitView lines={fileDiff.lines} />
        }
      </div>
    </div>
  );
};

// ─── Unified view ─────────────────────────────────────────────────────────────

const UnifiedView: React.FC<{ lines: DiffLine[] }> = ({ lines }) => (
  <div>
    {lines.map((line, i) => (
      <div key={i} style={s.lineRow(line.type)}>
        <span style={s.lineNo(line.type)}>{line.oldLineNo ?? ''}</span>
        <span style={s.lineNo(line.type)}>{line.newLineNo ?? ''}</span>
        <span style={s.linePrefix(line.type)}>
          {line.type === 'added' ? '+' : line.type === 'removed' ? '−' : line.type === 'header' ? '' : ' '}
        </span>
        <span style={s.lineContent(line.type)}>{line.content}</span>
      </div>
    ))}
  </div>
);

// ─── Split view ──────────────────────────────────────────────────────────────

const SplitView: React.FC<{ lines: DiffLine[] }> = ({ lines }) => {
  const leftLines  = lines.filter((l) => l.type !== 'added');
  const rightLines = lines.filter((l) => l.type !== 'removed');
  const maxLen = Math.max(leftLines.length, rightLines.length);

  return (
    <div style={{ display: 'flex' }}>
      {/* Left (old) */}
      <div style={{ flex: 1, borderRight: '1px solid #2a2a3a' }}>
        {Array.from({ length: maxLen }).map((_, i) => {
          const line = leftLines[i];
          if (!line) return <div key={i} style={{ height: '18px' }} />;
          return (
            <div key={i} style={s.lineRow(line.type)}>
              <span style={s.lineNo(line.type)}>{line.oldLineNo ?? ''}</span>
              <span style={s.lineContent(line.type)}>{line.content}</span>
            </div>
          );
        })}
      </div>
      {/* Right (new) */}
      <div style={{ flex: 1 }}>
        {Array.from({ length: maxLen }).map((_, i) => {
          const line = rightLines[i];
          if (!line) return <div key={i} style={{ height: '18px' }} />;
          return (
            <div key={i} style={s.lineRow(line.type)}>
              <span style={s.lineNo(line.type)}>{line.newLineNo ?? ''}</span>
              <span style={s.lineContent(line.type)}>{line.content}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
