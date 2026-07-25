/**
 * @nexus/agents — UI: AgentDashboard
 * Real-time dashboard showing active agents, health metrics, and task timelines.
 */

import React, { useState, useMemo } from 'react';
import { AgentDefinition, OrchestratedTask } from '@nexus/ai';
import { AgentHealthSnapshot } from '@nexus/ai';

// ─── Styles ───────────────────────────────────────────────────────────────────

const s: Record<string, any> = {
  root: {
    display: 'flex', flexDirection: 'column', height: '100%',
    background: '#13131a', color: '#cdd6f4',
    fontFamily: '"Inter", "Segoe UI", sans-serif', fontSize: '12px',
  },
  header: {
    padding: '10px 16px', background: '#1c1c28',
    borderBottom: '1px solid #2a2a3a', display: 'flex',
    alignItems: 'center', gap: '12px', flexShrink: 0,
  },
  body: { flex: 1, overflow: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' },
  statsRow: { display: 'flex', gap: '12px', flexShrink: 0 },
  statCard: (color: string): React.CSSProperties => ({
    flex: 1, padding: '12px 16px', borderRadius: '8px',
    background: '#1c1c28', border: `1px solid ${color}33`,
    boxShadow: `0 0 12px ${color}11`,
  }),
  statValue: (color: string): React.CSSProperties => ({
    fontSize: '24px', fontWeight: 700, color, marginBottom: '2px',
  }),
  statLabel: { fontSize: '11px', color: '#585b70', textTransform: 'uppercase', letterSpacing: '0.06em' },
  sectionTitle: { fontSize: '11px', fontWeight: 700, color: '#585b70', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '8px' },
  agentGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px' },
  agentCard: (enabled: boolean): React.CSSProperties => ({
    padding: '12px', borderRadius: '8px', background: '#1c1c28',
    border: `1px solid ${enabled ? '#2a2a4a' : '#2a2a2a'}`,
    opacity: enabled ? 1 : 0.5, transition: 'opacity 0.2s, border-color 0.2s',
  }),
  agentName: { fontWeight: 600, marginBottom: '4px', color: '#cdd6f4' },
  agentType: { fontSize: '10px', color: '#585b70', marginBottom: '8px' },
  agentMetrics: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  metric: (color: string): React.CSSProperties => ({
    fontSize: '10px', padding: '2px 6px', borderRadius: '4px',
    background: `${color}22`, color,
  }),
  healthBar: (pct: number, color: string): React.CSSProperties => ({
    height: '3px', borderRadius: '2px', marginTop: '8px',
    background: `linear-gradient(to right, ${color} ${pct}%, #2a2a3a ${pct}%)`,
  }),
  taskList: { display: 'flex', flexDirection: 'column', gap: '6px' },
  taskRow: (status: string): React.CSSProperties => ({
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '8px 12px', borderRadius: '6px', background: '#1c1c28',
    border: `1px solid ${
      status === 'completed' ? '#a6e3a133'
      : status === 'running'    ? '#89b4fa33'
      : status === 'failed'     ? '#f38ba833'
      : '#2a2a3a'
    }`,
  }),
  taskDot: (status: string): React.CSSProperties => ({
    width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0,
    background:
      status === 'completed' ? '#a6e3a1'
      : status === 'running'    ? '#89b4fa'
      : status === 'failed'     ? '#f38ba8'
      : '#585b70',
    boxShadow: status === 'running' ? '0 0 6px #89b4fa' : 'none',
  }),
  taskId:   { fontFamily: '"Cascadia Code", monospace', fontSize: '10px', color: '#585b70' },
  taskGoal: { flex: 1, color: '#cdd6f4', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  taskStatus: (status: string): React.CSSProperties => ({
    fontSize: '10px', padding: '2px 8px', borderRadius: '999px',
    color: status === 'completed' ? '#a6e3a1' : status === 'running' ? '#89b4fa' : status === 'failed' ? '#f38ba8' : '#585b70',
    background: status === 'completed' ? '#a6e3a122' : status === 'running' ? '#89b4fa22' : status === 'failed' ? '#f38ba822' : '#2a2a3a',
  }),
  searchInput: {
    background: '#252535', border: '1px solid #3a3a4a', borderRadius: '4px',
    padding: '4px 10px', color: '#cdd6f4', fontSize: '12px', outline: 'none',
    width: '180px',
  },
  badge: (color: string): React.CSSProperties => ({
    padding: '2px 8px', borderRadius: '999px', fontSize: '10px',
    background: `${color}22`, color,
  }),
};

// ─── Mock helpers ─────────────────────────────────────────────────────────────

function successRate(snap: AgentHealthSnapshot): number {
  const total = snap.tasksCompleted + snap.tasksFailed;
  if (total === 0) return 100;
  return Math.round((snap.tasksCompleted / total) * 100);
}

// ─── Props & Component ────────────────────────────────────────────────────────

export interface AgentDashboardProps {
  agents?: AgentDefinition[];
  health?: AgentHealthSnapshot[];
  tasks?: OrchestratedTask[];
  className?: string;
}

export const AgentDashboard: React.FC<AgentDashboardProps> = ({
  agents = [], health = [], tasks = [], className,
}) => {
  const [agentFilter, setAgentFilter] = useState('');

  const healthMap = useMemo(() => new Map(health.map((h) => [h.agentId, h])), [health]);

  const enabledCount  = agents.filter((a) => a.enabled).length;
  const runningTasks  = tasks.filter((t) => t.status === 'running').length;
  const completedTasks = tasks.filter((t) => t.status === 'done').length;
  const failedTasks   = tasks.filter((t) => t.status === 'failed').length;

  const filteredAgents = useMemo(() => {
    const q = agentFilter.toLowerCase();
    return agents.filter((a) => !q || a.name.toLowerCase().includes(q) || a.role.toLowerCase().includes(q));
  }, [agents, agentFilter]);

  const recentTasks = useMemo(() => [...tasks].reverse().slice(0, 20), [tasks]);

  return (
    <div style={s.root} className={className}>
      {/* Header */}
      <div style={s.header}>
        <span style={{ fontWeight: 700, color: '#7c6af7', fontSize: '13px' }}>⬡ AGENT DASHBOARD</span>
        <span style={s.badge('#a6e3a1')}>{enabledCount} active</span>
        <span style={s.badge('#89b4fa')}>{agents.length} total</span>
        <span style={{ flex: 1 }} />
        <input
          id="dashboard-agent-filter"
          style={s.searchInput}
          placeholder="Filter agents…"
          value={agentFilter}
          onChange={(e) => setAgentFilter(e.target.value)}
        />
      </div>

      <div style={s.body}>
        {/* Stats row */}
        <div style={s.statsRow}>
          {[
            { label: 'Active Agents',     value: enabledCount,    color: '#a6e3a1' },
            { label: 'Running Tasks',     value: runningTasks,    color: '#89b4fa' },
            { label: 'Completed Tasks',   value: completedTasks,  color: '#cba6f7' },
            { label: 'Failed Tasks',      value: failedTasks,     color: '#f38ba8' },
          ].map((stat) => (
            <div key={stat.label} style={s.statCard(stat.color)}>
              <div style={s.statValue(stat.color)}>{stat.value}</div>
              <div style={s.statLabel}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Agent health grid */}
        <div>
          <div style={s.sectionTitle}>Agent Health</div>
          <div style={s.agentGrid}>
            {filteredAgents.length === 0 ? (
              <div style={{ color: '#585b70', gridColumn: '1/-1' }}>No agents match filter</div>
            ) : filteredAgents.map((agent) => {
              const snap = healthMap.get(agent.id);
              const rate = snap ? successRate(snap) : 100;
              return (
                <div key={agent.id} style={s.agentCard(agent.enabled)}>
                  <div style={s.agentName}>{agent.name}</div>
                  <div style={s.agentType}>{agent.role} · p{agent.priority}</div>
                  <div style={s.agentMetrics}>
                    {snap && (
                      <>
                        <span style={s.metric('#a6e3a1')}>✓ {snap.tasksCompleted}</span>
                        {snap.tasksFailed > 0 && <span style={s.metric('#f38ba8')}>✕ {snap.tasksFailed}</span>}
                        {snap.averageLatencyMs > 0 && <span style={s.metric('#89b4fa')}>{snap.averageLatencyMs}ms</span>}
                      </>
                    )}
                    {!agent.enabled && <span style={s.metric('#585b70')}>disabled</span>}
                  </div>
                  <div style={s.healthBar(rate, rate > 80 ? '#a6e3a1' : rate > 50 ? '#f9e2af' : '#f38ba8')} />
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent tasks */}
        <div>
          <div style={s.sectionTitle}>Recent Tasks</div>
          <div style={s.taskList}>
            {recentTasks.length === 0 ? (
              <div style={{ color: '#585b70' }}>No tasks recorded</div>
            ) : recentTasks.map((task, i) => (
              <div key={task.id ?? i} style={s.taskRow(task.status ?? 'pending')}>
                <div style={s.taskDot(task.status ?? 'pending')} />
                <span style={s.taskId}>{task.id?.slice(0, 8) ?? '—'}</span>
                <span style={s.taskGoal}>{task.description}</span>
                <span style={s.taskStatus(task.status ?? 'pending')}>{task.status ?? 'pending'}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
