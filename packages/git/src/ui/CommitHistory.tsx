/**
 * @nexus/git — UI: CommitHistory
 * Interactive commit log timeline with search, branch filtering, and diff preview.
 */

import React, { useState, useMemo } from 'react';
import { CommitInfo, BranchInfo } from '../models/git';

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
  searchInput: {
    flex: 1, background: '#252535', border: '1px solid #3a3a4a',
    borderRadius: '4px', padding: '4px 10px', color: '#cdd6f4',
    fontSize: '12px', outline: 'none',
  },
  branchSelect: {
    background: '#252535', border: '1px solid #3a3a4a',
    borderRadius: '4px', padding: '4px 8px', color: '#cdd6f4',
    fontSize: '12px', outline: 'none',
  },
  body: { display: 'flex', flex: 1, overflow: 'hidden' },
  list: { width: '360px', overflowY: 'auto', borderRight: '1px solid #2a2a3a', flexShrink: 0 },
  commitRow: (active: boolean): React.CSSProperties => ({
    display: 'flex', gap: '10px', padding: '10px 12px',
    cursor: 'pointer', borderBottom: '1px solid #1a1a2a',
    background: active ? '#1e1e2e' : 'transparent',
    borderLeft: active ? '3px solid #7c6af7' : '3px solid transparent',
    transition: 'background 0.1s',
  }),
  avatar: {
    width: '30px', height: '30px', borderRadius: '50%',
    background: '#7c6af7', display: 'flex', alignItems: 'center',
    justifyContent: 'center', flexShrink: 0, fontSize: '12px',
    color: '#fff', fontWeight: 700,
  },
  commitMeta: { flex: 1, minWidth: 0 },
  commitMsg: { color: '#cdd6f4', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  commitSub: { color: '#585b70', fontSize: '11px', marginTop: '2px' },
  hash: {
    fontFamily: '"Cascadia Code", monospace', fontSize: '10px',
    color: '#89b4fa', background: '#1a1a2f', padding: '1px 5px', borderRadius: '3px',
  },
  detail: { flex: 1, overflow: 'auto', padding: '16px' },
  detailHash: { fontFamily: '"Cascadia Code", monospace', color: '#89b4fa', fontSize: '14px' },
  detailMsg: { fontSize: '15px', fontWeight: 600, margin: '8px 0 4px', color: '#cdd6f4' },
  detailMeta: { color: '#585b70', fontSize: '12px', marginBottom: '16px' },
  tag: {
    display: 'inline-block', padding: '2px 8px', borderRadius: '999px',
    background: '#a6e3a122', color: '#a6e3a1', fontSize: '10px', marginRight: '6px',
  },
  emptyState: { padding: '24px', color: '#585b70', textAlign: 'center' },
};

function initials(name: string): string {
  return name.split(' ').map((w) => w[0] ?? '').slice(0, 2).join('').toUpperCase() || '?';
}

function relativeTime(date: string | Date): string {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(date).toLocaleDateString();
}

export interface CommitHistoryProps {
  commits?: CommitInfo[];
  branches?: BranchInfo[];
  onCommitSelect?: (commit: CommitInfo) => void;
  className?: string;
}

export const CommitHistory: React.FC<CommitHistoryProps> = ({
  commits = [], branches = [], onCommitSelect, className,
}) => {
  const [query, setQuery] = useState('');
  const [selectedHash, setSelectedHash] = useState<string | null>(commits[0]?.hash ?? null);
  const [branchFilter, setBranchFilter] = useState('all');

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return commits.filter((c) =>
      (!q || c.message.toLowerCase().includes(q) || c.authorName.toLowerCase().includes(q) || c.hash.startsWith(q)) &&
      (branchFilter === 'all')
    );
  }, [commits, query, branchFilter]);

  const selected = commits.find((c) => c.hash === selectedHash);

  const handleSelect = (commit: CommitInfo) => {
    setSelectedHash(commit.hash);
    onCommitSelect?.(commit);
  };

  return (
    <div style={s.root} className={className}>
      <div style={s.toolbar}>
        <span style={{ fontWeight: 700, color: '#7c6af7', marginRight: '4px' }}>HISTORY</span>
        <input
          id="commit-search"
          style={s.searchInput}
          placeholder="Search commits…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select id="commit-branch-filter" style={s.branchSelect} value={branchFilter}
          onChange={(e) => setBranchFilter(e.target.value)}>
          <option value="all">All branches</option>
          {branches.map((b) => (
            <option key={b.name} value={b.name}>{b.shortName}</option>
          ))}
        </select>
        <span style={{ color: '#585b70', fontSize: '11px' }}>{filtered.length} commits</span>
      </div>

      <div style={s.body}>
        {/* Commit list */}
        <div style={s.list}>
          {filtered.length === 0
            ? <div style={s.emptyState}>No commits found</div>
            : filtered.map((c) => (
              <div key={c.hash} style={s.commitRow(c.hash === selectedHash)} onClick={() => handleSelect(c)}>
                <div style={{ ...s.avatar, background: `hsl(${c.authorName.charCodeAt(0) * 7 % 360}, 60%, 45%)` }}>
                  {initials(c.authorName)}
                </div>
                <div style={s.commitMeta}>
                  <div style={s.commitMsg}>{c.message}</div>
                  <div style={s.commitSub}>
                    <span>{c.authorName}</span>
                    <span style={{ margin: '0 4px' }}>·</span>
                    <span>{relativeTime(c.date)}</span>
                    <span style={{ margin: '0 4px' }}>·</span>
                    <span style={s.hash}>{c.hash.slice(0, 7)}</span>
                  </div>
                </div>
              </div>
            ))
          }
        </div>

        {/* Commit detail */}
        <div style={s.detail}>
          {selected ? (
            <>
              <div style={s.detailHash}>{selected.hash}</div>
              <div style={s.detailMsg}>{selected.message}</div>
              <div style={s.detailMeta}>
                <span>{selected.authorName}</span>
                <span style={{ margin: '0 6px' }}>·</span>
                <span>{selected.authorEmail}</span>
                <span style={{ margin: '0 6px' }}>·</span>
                <span>{new Date(selected.date).toLocaleString()}</span>
              </div>
              {(selected as any).refs && (
                <div style={{ marginBottom: '12px' }}>
                  {((selected as any).refs as string).split(',').filter(Boolean).map((ref: string) => (
                    <span key={ref} style={s.tag}>{ref.trim()}</span>
                  ))}
                </div>
              )}
              <div style={{ borderTop: '1px solid #2a2a3a', paddingTop: '12px', color: '#585b70' }}>
                Select a commit and use the Diff Viewer to see changed files.
              </div>
            </>
          ) : (
            <div style={s.emptyState}>Select a commit to view details</div>
          )}
        </div>
      </div>
    </div>
  );
};
