/**
 * @nexus/git — UI: MergeConflictResolver
 * Three-way conflict resolver: ours | merged | theirs
 */

import React, { useState, useCallback } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

export type ConflictSide = 'ours' | 'theirs' | 'manual';

export interface ConflictHunk {
  id: string;
  /** Lines before the conflict marker */
  context: string[];
  /** HEAD / current branch lines */
  ours: string[];
  /** Incoming / theirs lines */
  theirs: string[];
  /** Resolution chosen so far */
  resolution?: ConflictSide;
  /** Manually edited text (when resolution === 'manual') */
  manualText?: string;
}

export interface ConflictFile {
  path: string;
  hunks: ConflictHunk[];
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s: Record<string, any> = {
  root: {
    display: 'flex', flexDirection: 'column', height: '100%',
    background: '#13131a', color: '#cdd6f4',
    fontFamily: '"Inter", "Segoe UI", sans-serif', fontSize: '12px',
  },
  toolbar: {
    display: 'flex', alignItems: 'center', gap: '8px',
    padding: '6px 12px', background: '#1c1c28',
    borderBottom: '1px solid #2a2a3a', flexShrink: 0,
  },
  body: { flex: 1, overflow: 'auto', padding: '0' },
  hunk: {
    borderBottom: '1px solid #2a2a3a', margin: '0',
  },
  hunkHeader: {
    display: 'flex', alignItems: 'center', gap: '8px',
    padding: '6px 12px', background: '#1c1c28',
    borderBottom: '1px solid #2a2a3a',
  },
  threeWay: { display: 'flex', minHeight: '80px' },
  pane: (color: string): React.CSSProperties => ({
    flex: 1, borderRight: '1px solid #2a2a3a', overflow: 'auto',
    background: color, padding: '6px 10px',
    fontFamily: '"Cascadia Code", monospace', fontSize: '12px',
    whiteSpace: 'pre', lineHeight: '18px',
  }),
  paneHeader: (color: string): React.CSSProperties => ({
    padding: '4px 10px', fontSize: '10px', fontWeight: 700,
    letterSpacing: '0.08em', color: '#fff', background: color,
    textTransform: 'uppercase',
  }),
  acceptBtn: (active: boolean, color: string): React.CSSProperties => ({
    padding: '3px 10px', borderRadius: '4px', border: 'none',
    cursor: 'pointer', fontSize: '11px',
    background: active ? color : '#252535',
    color: active ? '#fff' : '#888',
    transition: 'background 0.15s',
  }),
  resolvedBadge: {
    padding: '2px 8px', borderRadius: '999px',
    background: '#a6e3a122', color: '#a6e3a1', fontSize: '10px',
  },
  unresolvedBadge: {
    padding: '2px 8px', borderRadius: '999px',
    background: '#f38ba822', color: '#f38ba8', fontSize: '10px',
  },
  footer: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '8px 12px', background: '#1c1c28',
    borderTop: '1px solid #2a2a3a', flexShrink: 0,
  },
  primaryBtn: {
    padding: '5px 16px', borderRadius: '5px', border: 'none',
    background: '#7c6af7', color: '#fff', cursor: 'pointer',
    fontSize: '12px', fontWeight: 600, transition: 'opacity 0.15s',
  },
  textArea: {
    width: '100%', minHeight: '80px', background: '#0d0d14',
    border: '1px solid #3a3a4a', color: '#cdd6f4',
    fontFamily: '"Cascadia Code", monospace', fontSize: '12px',
    padding: '6px', resize: 'vertical', borderRadius: '4px', outline: 'none',
    boxSizing: 'border-box',
  },
};

// ─── HunkBlock ────────────────────────────────────────────────────────────────

const HunkBlock: React.FC<{
  hunk: ConflictHunk;
  index: number;
  onChange: (id: string, resolution: ConflictSide, manual?: string) => void;
}> = ({ hunk, index, onChange }) => {
  const [manual, setManual] = useState(hunk.manualText ?? '');
  const resolved = !!hunk.resolution;

  return (
    <div style={s.hunk}>
      <div style={s.hunkHeader}>
        <span style={{ color: '#585b70' }}>Conflict {index + 1}</span>
        {resolved
          ? <span style={s.resolvedBadge}>✓ Resolved</span>
          : <span style={s.unresolvedBadge}>Unresolved</span>
        }
        <span style={{ flex: 1 }} />
        <button
          style={s.acceptBtn(hunk.resolution === 'ours', '#89b4fa')}
          onClick={() => onChange(hunk.id, 'ours')}
        >Accept Ours</button>
        <button
          style={s.acceptBtn(hunk.resolution === 'theirs', '#f38ba8')}
          onClick={() => onChange(hunk.id, 'theirs')}
        >Accept Theirs</button>
        <button
          style={s.acceptBtn(hunk.resolution === 'manual', '#a6e3a1')}
          onClick={() => onChange(hunk.id, 'manual', manual)}
        >Manual</button>
      </div>

      {/* Three-way panes */}
      <div style={s.threeWay}>
        {/* Ours */}
        <div>
          <div style={s.paneHeader('#1a3a5c')}>← Ours (HEAD)</div>
          <div style={{ ...s.pane('#0d1a2a'), borderRight: '1px solid #2a2a3a' }}>
            {hunk.ours.join('\n') || <span style={{ color: '#444' }}>(empty)</span>}
          </div>
        </div>

        {/* Result */}
        <div style={{ flex: 1, borderRight: '1px solid #2a2a3a', display: 'flex', flexDirection: 'column' }}>
          <div style={s.paneHeader('#2a2a2a')}>⬡ Result</div>
          <div style={{ flex: 1, padding: '6px', background: '#0d0d14' }}>
            {hunk.resolution === 'manual' ? (
              <textarea
                style={s.textArea}
                value={manual}
                onChange={(e) => { setManual(e.target.value); onChange(hunk.id, 'manual', e.target.value); }}
              />
            ) : (
              <pre style={{ margin: 0, color: hunk.resolution ? '#cdd6f4' : '#444', fontFamily: '"Cascadia Code", monospace', fontSize: '12px' }}>
                {hunk.resolution === 'ours'   ? hunk.ours.join('\n')
                  : hunk.resolution === 'theirs' ? hunk.theirs.join('\n')
                  : 'Choose a resolution above'}
              </pre>
            )}
          </div>
        </div>

        {/* Theirs */}
        <div>
          <div style={s.paneHeader('#5c1a1a')}>Theirs (Incoming) →</div>
          <div style={{ ...s.pane('#2a0d0d') }}>
            {hunk.theirs.join('\n') || <span style={{ color: '#444' }}>(empty)</span>}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

export interface MergeConflictResolverProps {
  file?: ConflictFile;
  onResolve?: (file: ConflictFile, resolvedContent: string) => void;
  onCancel?: () => void;
  className?: string;
}

export const MergeConflictResolver: React.FC<MergeConflictResolverProps> = ({
  file: initialFile, onResolve, onCancel, className,
}) => {
  const [file, setFile] = useState<ConflictFile | undefined>(initialFile);

  const handleChange = useCallback((id: string, resolution: ConflictSide, manual?: string) => {
    setFile((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        hunks: prev.hunks.map((h) =>
          h.id === id ? { ...h, resolution, manualText: manual } : h
        ),
      };
    });
  }, []);

  const resolvedCount = file?.hunks.filter((h) => h.resolution).length ?? 0;
  const totalCount    = file?.hunks.length ?? 0;
  const allResolved   = totalCount > 0 && resolvedCount === totalCount;

  const buildResult = (): string => {
    if (!file) return '';
    return file.hunks.map((h) => {
      const lines = h.resolution === 'ours'   ? h.ours
        : h.resolution === 'theirs' ? h.theirs
        : h.resolution === 'manual' ? (h.manualText ?? '').split('\n')
        : [];
      return [...h.context, ...lines].join('\n');
    }).join('\n');
  };

  const handleResolve = () => {
    if (!file || !allResolved) return;
    onResolve?.(file, buildResult());
  };

  if (!file) {
    return (
      <div style={{ ...s.root, alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ color: '#585b70' }}>No conflict file loaded</span>
      </div>
    );
  }

  return (
    <div style={s.root} className={className}>
      <div style={s.toolbar}>
        <span style={{ fontWeight: 700, color: '#f38ba8' }}>CONFLICTS</span>
        <span style={{ color: '#585b70' }}>{file.path}</span>
        <span style={{ flex: 1 }} />
        <span style={allResolved ? s.resolvedBadge : s.unresolvedBadge}>
          {resolvedCount}/{totalCount} resolved
        </span>
      </div>

      <div style={s.body}>
        {file.hunks.map((h, i) => (
          <HunkBlock key={h.id} hunk={h} index={i} onChange={handleChange} />
        ))}
      </div>

      <div style={s.footer}>
        <button
          id="conflict-resolve-btn"
          style={{ ...s.primaryBtn, opacity: allResolved ? 1 : 0.4, cursor: allResolved ? 'pointer' : 'not-allowed' }}
          onClick={handleResolve}
          disabled={!allResolved}
        >Apply Resolution</button>
        <button
          id="conflict-cancel-btn"
          style={{ ...s.primaryBtn, background: '#252535', color: '#888' }}
          onClick={onCancel}
        >Cancel</button>
        {!allResolved && (
          <span style={{ color: '#f38ba8', fontSize: '11px' }}>
            {totalCount - resolvedCount} conflict{totalCount - resolvedCount !== 1 ? 's' : ''} remaining
          </span>
        )}
      </div>
    </div>
  );
};
