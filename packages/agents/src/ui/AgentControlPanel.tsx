/**
 * @nexus/agents — UI: AgentControlPanel
 * User control surface for enabling/disabling, prioritizing, and configuring individual agents.
 */

import React, { useState, useCallback, useMemo } from 'react';
import { AgentDefinition, AgentCapability } from '@nexus/ai';

// ─── Styles ───────────────────────────────────────────────────────────────────

const PRIORITY_COLORS: Record<number, string> = { 1: '#f38ba8', 2: '#f9e2af', 3: '#89b4fa', 4: '#a6e3a1', 5: '#585b70' };
const TYPE_COLORS: Record<string, string> = {
  architect: '#cba6f7', frontend: '#89b4fa', backend: '#a6e3a1',
  devops: '#f9e2af', security: '#f38ba8', general: '#585b70',
};

const s: Record<string, any> = {
  root: {
    display: 'flex', flexDirection: 'column', height: '100%',
    background: '#13131a', color: '#cdd6f4',
    fontFamily: '"Inter", "Segoe UI", sans-serif', fontSize: '12px',
  },
  toolbar: {
    display: 'flex', alignItems: 'center', gap: '8px',
    padding: '8px 14px', background: '#1c1c28',
    borderBottom: '1px solid #2a2a3a', flexShrink: 0,
  },
  searchInput: {
    flex: 1, background: '#252535', border: '1px solid #3a3a4a',
    borderRadius: '4px', padding: '4px 10px', color: '#cdd6f4',
    fontSize: '12px', outline: 'none',
  },
  filterBtn: (active: boolean): React.CSSProperties => ({
    padding: '3px 10px', borderRadius: '4px', border: 'none',
    background: active ? '#7c6af7' : '#252535', color: active ? '#fff' : '#888',
    cursor: 'pointer', fontSize: '11px', transition: 'background 0.15s',
  }),
  body: { flex: 1, overflow: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' as const },
  th: {
    padding: '6px 14px', textAlign: 'left' as const,
    fontSize: '10px', fontWeight: 700, letterSpacing: '0.08em',
    textTransform: 'uppercase' as const, color: '#585b70',
    borderBottom: '1px solid #2a2a3a', background: '#1c1c28',
    userSelect: 'none' as const, cursor: 'pointer',
  },
  tr: (even: boolean): React.CSSProperties => ({
    background: even ? '#18181f' : '#13131a',
    transition: 'background 0.1s',
  }),
  td: { padding: '8px 14px', borderBottom: '1px solid #1e1e2a', verticalAlign: 'middle' as const },
  toggle: (enabled: boolean): React.CSSProperties => ({
    position: 'relative', display: 'inline-block',
    width: '34px', height: '18px', cursor: 'pointer',
  }),
  toggleTrack: (enabled: boolean): React.CSSProperties => ({
    position: 'absolute', inset: 0, borderRadius: '9px',
    background: enabled ? '#7c6af7' : '#2a2a3a',
    transition: 'background 0.2s',
  }),
  toggleThumb: (enabled: boolean): React.CSSProperties => ({
    position: 'absolute', top: '2px',
    left: enabled ? '18px' : '2px', width: '14px', height: '14px',
    borderRadius: '50%', background: '#fff',
    transition: 'left 0.2s',
  }),
  priorityBadge: (p: number): React.CSSProperties => ({
    display: 'inline-block', padding: '2px 8px', borderRadius: '999px',
    background: `${PRIORITY_COLORS[p] ?? '#585b70'}22`,
    color: PRIORITY_COLORS[p] ?? '#585b70', fontSize: '10px', fontWeight: 700,
  }),
  typeBadge: (t: string): React.CSSProperties => ({
    display: 'inline-block', padding: '2px 8px', borderRadius: '4px',
    background: `${TYPE_COLORS[t] ?? '#585b70'}22`,
    color: TYPE_COLORS[t] ?? '#585b70', fontSize: '10px',
  }),
  capsList: { display: 'flex', gap: '4px', flexWrap: 'wrap' as const },
  cap: {
    padding: '1px 6px', borderRadius: '3px',
    background: '#252535', color: '#585b70', fontSize: '10px',
  },
  prioritySelect: {
    background: '#252535', border: '1px solid #3a3a4a', borderRadius: '4px',
    padding: '2px 4px', color: '#cdd6f4', fontSize: '11px', outline: 'none',
    width: '48px',
  },
  actionBtn: {
    padding: '3px 10px', borderRadius: '4px', border: 'none',
    background: '#252535', color: '#888', cursor: 'pointer',
    fontSize: '11px', transition: 'background 0.15s, color 0.15s',
  },
  footer: {
    padding: '8px 14px', background: '#1c1c28',
    borderTop: '1px solid #2a2a3a', display: 'flex',
    alignItems: 'center', gap: '10px', flexShrink: 0,
    fontSize: '11px', color: '#585b70',
  },
  primaryBtn: {
    padding: '4px 14px', borderRadius: '5px', border: 'none',
    background: '#7c6af7', color: '#fff', cursor: 'pointer',
    fontSize: '11px', fontWeight: 600,
  },
};

// ─── Toggle Switch ────────────────────────────────────────────────────────────

const Toggle: React.FC<{ enabled: boolean; onChange: () => void; id: string }> = ({ enabled, onChange, id }) => (
  <div style={s.toggle(enabled)} id={id} onClick={onChange} role="switch" aria-checked={enabled}>
    <div style={s.toggleTrack(enabled)} />
    <div style={s.toggleThumb(enabled)} />
  </div>
);

// ─── Props & Component ────────────────────────────────────────────────────────

export interface AgentControlPanelProps {
  agents?: AgentDefinition[];
  onToggle?: (agentId: string, enabled: boolean) => void;
  onPriorityChange?: (agentId: string, priority: number) => void;
  onEnableAll?: () => void;
  onDisableAll?: () => void;
  className?: string;
}

type SortKey = 'name' | 'role' | 'priority' | 'enabled';
type FilterMode = 'all' | 'enabled' | 'disabled';

export const AgentControlPanel: React.FC<AgentControlPanelProps> = ({
  agents: initialAgents = [],
  onToggle, onPriorityChange, onEnableAll, onDisableAll, className,
}) => {
  const [agents, setAgents] = useState<AgentDefinition[]>(initialAgents);
  const [query, setQuery]   = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [sortKey, setSortKey]   = useState<SortKey>('priority');
  const [sortAsc, setSortAsc]   = useState(true);

  const handleToggle = useCallback((id: string) => {
    setAgents((prev) => prev.map((a) => {
      if (a.id !== id) return a;
      const next = { ...a, enabled: !a.enabled };
      onToggle?.(id, next.enabled);
      return next;
    }));
  }, [onToggle]);

  const handlePriority = useCallback((id: string, p: number) => {
    setAgents((prev) => prev.map((a) => a.id === id ? { ...a, priority: p } : a));
    onPriorityChange?.(id, p);
  }, [onPriorityChange]);

  const handleSort = useCallback((key: SortKey) => {
    setSortKey((prev) => { if (prev === key) setSortAsc((a) => !a); return key; });
  }, []);

  const displayed = useMemo(() => {
    const q = query.toLowerCase();
    let list = agents.filter((a) => {
      if (q && !a.name.toLowerCase().includes(q) && !a.role.toLowerCase().includes(q)) return false;
      if (filter === 'enabled' && !a.enabled) return false;
      if (filter === 'disabled' && a.enabled) return false;
      return true;
    });
    list = [...list].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'name')     cmp = a.name.localeCompare(b.name);
      else if (sortKey === 'role')     cmp = a.role.localeCompare(b.role);
      else if (sortKey === 'priority') cmp = a.priority - b.priority;
      else if (sortKey === 'enabled')  cmp = (a.enabled ? 0 : 1) - (b.enabled ? 0 : 1);
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [agents, query, filter, sortKey, sortAsc]);

  const enabledCount = agents.filter((a) => a.enabled).length;

  const SortHeader: React.FC<{ label: string; col: SortKey }> = ({ label, col }) => (
    <th style={s.th} onClick={() => handleSort(col)}>
      {label} {sortKey === col ? (sortAsc ? '↑' : '↓') : ''}
    </th>
  );

  return (
    <div style={s.root} className={className}>
      {/* Toolbar */}
      <div style={s.toolbar}>
        <span style={{ fontWeight: 700, color: '#7c6af7' }}>AGENTS</span>
        <input
          id="control-search"
          style={s.searchInput}
          placeholder="Search agents…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {(['all', 'enabled', 'disabled'] as FilterMode[]).map((f) => (
          <button key={f} style={s.filterBtn(filter === f)} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={s.body}>
        <table style={s.table}>
          <thead>
            <tr>
              <SortHeader label="Enabled"  col="enabled" />
              <SortHeader label="Name"     col="name" />
              <SortHeader label="Role"     col="role" />
              <SortHeader label="Priority" col="priority" />
              <th style={s.th}>Capabilities</th>
              <th style={s.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {displayed.length === 0 ? (
              <tr><td colSpan={6} style={{ ...s.td, color: '#585b70', textAlign: 'center', padding: '24px' }}>No agents match</td></tr>
            ) : displayed.map((agent, i) => (
              <tr key={agent.id} style={s.tr(i % 2 === 0)}>
                <td style={s.td}>
                  <Toggle
                    id={`toggle-${agent.id}`}
                    enabled={agent.enabled}
                    onChange={() => handleToggle(agent.id)}
                  />
                </td>
                <td style={s.td}>
                  <div style={{ fontWeight: 500, color: agent.enabled ? '#cdd6f4' : '#585b70' }}>{agent.name}</div>
                  <div style={{ fontSize: '10px', color: '#585b70', fontFamily: '"Cascadia Code", monospace' }}>{agent.id.slice(0, 14)}</div>
                </td>
                <td style={s.td}><span style={s.typeBadge(agent.role)}>{agent.role}</span></td>
                <td style={s.td}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={s.priorityBadge(agent.priority)}>P{agent.priority}</span>
                    <select
                      id={`priority-${agent.id}`}
                      style={s.prioritySelect}
                      value={agent.priority}
                      onChange={(e) => handlePriority(agent.id, Number(e.target.value))}
                    >
                      {[1, 2, 3, 4, 5].map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                </td>
                <td style={s.td}>
                  <div style={s.capsList}>
                    {(agent.capabilities ?? []).slice(0, 3).map((cap: AgentCapability) => (
                      <span key={cap.key} style={s.cap}>{cap.key}</span>
                    ))}
                    {(agent.capabilities?.length ?? 0) > 3 && (
                      <span style={s.cap}>+{(agent.capabilities?.length ?? 0) - 3}</span>
                    )}
                  </div>
                </td>
                <td style={s.td}>
                  <button
                    style={s.actionBtn}
                    onClick={() => handleToggle(agent.id)}
                    id={`action-toggle-${agent.id}`}
                  >
                    {agent.enabled ? 'Disable' : 'Enable'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div style={s.footer}>
        <span>{enabledCount}/{agents.length} agents active · showing {displayed.length}</span>
        <span style={{ flex: 1 }} />
        <button id="ctrl-enable-all"  style={s.primaryBtn} onClick={onEnableAll}>Enable All</button>
        <button id="ctrl-disable-all" style={{ ...s.primaryBtn, background: '#252535', color: '#888' }} onClick={onDisableAll}>Disable All</button>
      </div>
    </div>
  );
};
