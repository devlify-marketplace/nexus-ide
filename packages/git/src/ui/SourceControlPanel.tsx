/**
 * @nexus/git — UI: Source Control Panel
 * Simple React component that interacts with the GitFacade to display repository status,
 * branch list, commit history and basic actions (refresh, commit, push, pull).
 */

import React, { useEffect, useState } from 'react';
import { GitFacade } from '../services/git-facade';
import { GitStatus, BranchInfo, CommitInfo, RepositoryInfo } from '../models/git';
import { Logger } from '../utils/logger';

// Minimal styling – in a real IDE this would be part of the shared theme.
const panelStyle: React.CSSProperties = {
  padding: '1rem',
  background: 'var(--panel-bg, #1e1e1e)',
  color: 'var(--text-primary, #ffffff)',
  fontFamily: '"Inter", sans-serif',
  height: '100%',
  overflowY: 'auto',
};

export const SourceControlPanel: React.FC = () => {
  const [repoInfo, setRepoInfo] = useState<RepositoryInfo | null>(null);
  const [status, setStatus] = useState<GitStatus | null>(null);
  const [branches, setBranches] = useState<BranchInfo[]>([]);
  const [commits, setCommits] = useState<CommitInfo[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const facade = React.useMemo(() => new GitFacade(), []);

  const refreshAll = async () => {
    setLoading(true);
    try {
      const info = await facade.repository.getInfo();
      setRepoInfo(info);
      const st = await facade.repository.getStatus();
      setStatus(st);
      const br = await facade.branch.list();
      setBranches(br);
      const log = await facade.commit.log({ maxCount: 20 });
      setCommits(log);
    } catch (e) {
      Logger.error('Failed to refresh Git UI', e);
    } finally {
      setLoading(false);
    }
  };

  const handleCommit = async () => {
    if (!message) return;
    try {
      await facade.commit.stage();
      await facade.commit.commit(message);
      setMessage('');
      await refreshAll();
    } catch (e) {
      Logger.error('Commit failed', e);
    }
  };

  const handlePush = async () => {
    try {
      await facade.remote.push();
      await refreshAll();
    } catch (e) {
      Logger.error('Push failed', e);
    }
  };

  const handlePull = async () => {
    try {
      await facade.remote.pull();
      await refreshAll();
    } catch (e) {
      Logger.error('Pull failed', e);
    }
  };

  useEffect(() => {
    refreshAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={panelStyle}>
      <h2>Source Control</h2>
      {loading && <p>Loading…</p>}
      {repoInfo && (
        <div>
          <p><strong>Repository:</strong> {repoInfo.root}</p>
          <p><strong>Current branch:</strong> {repoInfo.currentBranch}</p>
        </div>
      )}
      <section>
        <h3>Status</h3>
        {status?.files.length ? (
          <ul>
            {status.files.map((f, i) => (
              <li key={i}>{f.path} – {f.status}</li>
            ))}
          </ul>
        ) : (<p>Clean</p>)}
      </section>
      <section>
        <h3>Branches</h3>
        <ul>
          {branches.map(b => (
            <li key={b.name} style={{ fontWeight: b.current ? 'bold' : undefined }}>
              {b.shortName}{b.current ? ' (current)' : ''}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3>Commit History</h3>
        <ul>
          {commits.map(c => (
            <li key={c.hash}>
              <strong>{c.hash.slice(0, 7)}</strong> – {c.message} ({c.authorName})
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3>Commit</h3>
        <textarea
          rows={3}
          placeholder="Commit message"
          value={message}
          onChange={e => setMessage(e.target.value)}
          style={{ width: '100%', marginBottom: '0.5rem' }}
        />
        <button onClick={handleCommit} disabled={!message}>Commit</button>
        <button onClick={handlePull} style={{ marginLeft: '0.5rem' }}>Pull</button>
        <button onClick={handlePush} style={{ marginLeft: '0.5rem' }}>Push</button>
        <button onClick={refreshAll} style={{ marginLeft: '0.5rem' }}>Refresh</button>
      </section>
    </div>
  );
};
