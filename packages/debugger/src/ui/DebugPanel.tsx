/**
 * @nexus/debugger — UI: DebugPanel
 * Full-featured debugging panel: call stack, breakpoints, variables, watch,
 * debug console, and execution controls.
 */

import React, { useState, useCallback } from 'react';
import { DebugSessionInfo, Breakpoint, StackFrame, Thread, Variable } from '../models/debugger';

// ─── Styles ───────────────────────────────────────────────────────────────────

const s: Record<string, any> = {
  root: {
    display: 'flex', flexDirection: 'column', height: '100%',
    background: '#13131a', color: '#cdd6f4',
    fontFamily: '"Inter", "Segoe UI", sans-serif', fontSize: '12px',
  },
  toolbar: {
    display: 'flex', alignItems: 'center', gap: '4px',
    padding: '6px 10px', background: '#1c1c28',
    borderBottom: '1px solid #2a2a3a', flexShrink: 0,
  },
  iconBtn: (disabled = false): React.CSSProperties => ({
    background: 'none', border: 'none',
    color: disabled ? '#444' : '#89b4fa',
    cursor: disabled ? 'not-allowed' : 'pointer',
    padding: '4px 8px', borderRadius: '4px', fontSize: '16px',
    transition: 'background 0.15s',
    opacity: disabled ? 0.4 : 1,
  }),
  body: { display: 'flex', flex: 1, overflow: 'hidden' },
  sidebar: {
    width: '240px', borderRight: '1px solid #2a2a3a',
    display: 'flex', flexDirection: 'column', overflow: 'hidden', flexShrink: 0,
  },
  section: { display: 'flex', flexDirection: 'column', borderBottom: '1px solid #2a2a3a' },
  sectionHeader: {
    padding: '6px 10px', background: '#1c1c28',
    color: '#888', fontSize: '10px', fontWeight: 700,
    letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer',
    userSelect: 'none',
  },
  sectionBody: { overflow: 'auto', maxHeight: '160px' },
  listItem: (active = false): React.CSSProperties => ({
    padding: '3px 10px', cursor: 'pointer',
    background: active ? '#252535' : 'transparent',
    borderLeft: active ? '2px solid #7c6af7' : '2px solid transparent',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
    color: active ? '#cdd6f4' : '#888',
    transition: 'background 0.1s',
  }),
  main: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  variablesPanel: { flex: 1, overflow: 'auto', padding: '6px 10px' },
  varRow: (depth = 0): React.CSSProperties => ({
    display: 'flex', gap: '6px', padding: '2px 0',
    paddingLeft: `${depth * 14}px`,
  }),
  varName:  { color: '#89b4fa', minWidth: '120px' },
  varValue: { color: '#a6e3a1', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' },
  varType:  { color: '#585b70', fontStyle: 'italic', fontSize: '11px' },
  console: {
    height: '140px', flexShrink: 0, borderTop: '1px solid #2a2a3a',
    background: '#0d0d14', overflow: 'auto', padding: '6px 10px',
    fontFamily: '"Cascadia Code", monospace', fontSize: '12px',
  },
  consoleInput: {
    display: 'flex', borderTop: '1px solid #2a2a3a',
    background: '#0d0d14', flexShrink: 0,
  },
  inputField: {
    flex: 1, background: 'none', border: 'none', color: '#a6e3a1',
    fontFamily: '"Cascadia Code", monospace', fontSize: '12px',
    padding: '6px 10px', outline: 'none',
  },
  pill: (color: string): React.CSSProperties => ({
    display: 'inline-block', padding: '1px 6px', borderRadius: '999px',
    background: color, fontSize: '10px', marginLeft: '6px',
  }),
  bpItem: {
    display: 'flex', alignItems: 'center', gap: '6px',
    padding: '3px 10px', cursor: 'pointer',
  },
  bpDot: (enabled: boolean): React.CSSProperties => ({
    width: '10px', height: '10px', borderRadius: '50%',
    background: enabled ? '#f38ba8' : '#444', flexShrink: 0,
  }),
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const BreakpointList: React.FC<{
  breakpoints: Breakpoint[];
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}> = ({ breakpoints, onToggle, onRemove }) => (
  <div style={s.sectionBody}>
    {breakpoints.length === 0
      ? <div style={{ padding: '6px 10px', color: '#444' }}>No breakpoints</div>
      : breakpoints.map((bp) => (
        <div key={bp.id} style={s.bpItem}>
          <span style={s.bpDot(bp.enabled)} onClick={() => onToggle(bp.id)} title="Toggle" />
          <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', color: '#cdd6f4' }}>
            {bp.source.split('/').pop()}:{bp.line}
          </span>
          <span style={{ color: '#444', cursor: 'pointer' }} onClick={() => onRemove(bp.id)}>✕</span>
        </div>
      ))
    }
  </div>
);

const CallStack: React.FC<{
  frames: StackFrame[];
  activeFrameId?: number;
  onSelect: (frame: StackFrame) => void;
}> = ({ frames, activeFrameId, onSelect }) => (
  <div style={s.sectionBody}>
    {frames.length === 0
      ? <div style={{ padding: '6px 10px', color: '#444' }}>Not paused</div>
      : frames.map((f) => (
        <div key={f.id} style={s.listItem(f.id === activeFrameId)} onClick={() => onSelect(f)}>
          <span style={{ color: '#cba6f7' }}>{f.name}</span>
          <span style={{ color: '#585b70', marginLeft: '4px' }}>{f.source.split('/').pop()}:{f.line}</span>
        </div>
      ))
    }
  </div>
);

interface VarRowProps { variable: Variable; depth?: number; }
const VarRow: React.FC<VarRowProps> = ({ variable, depth = 0 }) => (
  <div style={s.varRow(depth)}>
    <span style={s.varName}>{variable.name}</span>
    <span style={s.varValue}>{variable.value}</span>
    {variable.type && <span style={s.varType}>{variable.type}</span>}
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────

export interface DebugPanelProps {
  session?: DebugSessionInfo;
  breakpoints?: Breakpoint[];
  threads?: Thread[];
  frames?: StackFrame[];
  variables?: Variable[];
  onContinue?: () => void;
  onPause?: () => void;
  onStepOver?: () => void;
  onStepIn?: () => void;
  onStepOut?: () => void;
  onStop?: () => void;
  onRestart?: () => void;
  onToggleBreakpoint?: (id: string) => void;
  onRemoveBreakpoint?: (id: string) => void;
  onFrameSelect?: (frame: StackFrame) => void;
  onEvaluate?: (expr: string) => Promise<string>;
  className?: string;
}

interface ConsoleEntry { text: string; kind: 'input' | 'output' | 'error'; }

export const DebugPanel: React.FC<DebugPanelProps> = ({
  session, breakpoints = [], threads = [], frames = [], variables = [],
  onContinue, onPause, onStepOver, onStepIn, onStepOut, onStop, onRestart,
  onToggleBreakpoint, onRemoveBreakpoint, onFrameSelect, onEvaluate, className,
}) => {
  const [activeFrameId, setActiveFrameId] = useState<number | undefined>(frames[0]?.id);
  const [consoleEntries, setConsoleEntries] = useState<ConsoleEntry[]>([]);
  const [consoleInput, setConsoleInput] = useState('');
  const [expandedSections, setExpandedSections] = useState({ callStack: true, breakpoints: true, variables: true });

  const isPaused  = session?.state === 'stopped';
  const isRunning = session?.state === 'running';
  const isStopped = !session;

  const toggleSection = useCallback((key: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleFrameSelect = useCallback((frame: StackFrame) => {
    setActiveFrameId(frame.id);
    onFrameSelect?.(frame);
  }, [onFrameSelect]);

  const handleEval = useCallback(async () => {
    if (!consoleInput.trim()) return;
    const expr = consoleInput.trim();
    setConsoleInput('');
    setConsoleEntries((prev) => [...prev, { text: `> ${expr}`, kind: 'input' }]);
    try {
      const result = await onEvaluate?.(expr) ?? '(no evaluator)';
      setConsoleEntries((prev) => [...prev, { text: result, kind: 'output' }]);
    } catch (e: any) {
      setConsoleEntries((prev) => [...prev, { text: String(e?.message ?? e), kind: 'error' }]);
    }
  }, [consoleInput, onEvaluate]);

  const stateColor = session?.state === 'running' ? '#a6e3a1'
    : session?.state === 'stopped' ? '#f9e2af'
    : session?.state === 'terminated' ? '#f38ba8' : '#585b70';

  return (
    <div style={s.root} className={className}>
      {/* Toolbar */}
      <div style={s.toolbar}>
        <span style={{ fontWeight: 700, color: '#7c6af7', marginRight: '8px' }}>DEBUG</span>
        {session && (
          <span style={{ ...s.pill(stateColor + '22'), color: stateColor }}>
            {session.state}
          </span>
        )}
        <span style={{ flex: 1 }} />
        <button id="dbg-continue" style={s.iconBtn(!isPaused)} title="Continue (F5)"     onClick={onContinue}  disabled={!isPaused}>▶</button>
        <button id="dbg-pause"    style={s.iconBtn(!isRunning)} title="Pause (F6)"       onClick={onPause}     disabled={!isRunning}>⏸</button>
        <button id="dbg-stepover" style={s.iconBtn(!isPaused)} title="Step Over (F10)"   onClick={onStepOver}  disabled={!isPaused}>↷</button>
        <button id="dbg-stepin"   style={s.iconBtn(!isPaused)} title="Step Into (F11)"   onClick={onStepIn}    disabled={!isPaused}>↡</button>
        <button id="dbg-stepout"  style={s.iconBtn(!isPaused)} title="Step Out (⇧F11)"   onClick={onStepOut}   disabled={!isPaused}>↟</button>
        <button id="dbg-restart"  style={s.iconBtn(isStopped)} title="Restart (⇧F5)"     onClick={onRestart}   disabled={isStopped}>↺</button>
        <button id="dbg-stop"     style={s.iconBtn(isStopped)} title="Stop (⇧F5)"        onClick={onStop}      disabled={isStopped} >■</button>
      </div>

      <div style={s.body}>
        {/* Sidebar: call stack + breakpoints */}
        <div style={s.sidebar}>
          <div style={s.section}>
            <div style={s.sectionHeader} onClick={() => toggleSection('callStack')}>
              {expandedSections.callStack ? '▼' : '▶'} Call Stack
              <span style={{ ...s.pill('#89b4fa22'), color: '#89b4fa' }}>{frames.length}</span>
            </div>
            {expandedSections.callStack && (
              <CallStack frames={frames} activeFrameId={activeFrameId} onSelect={handleFrameSelect} />
            )}
          </div>
          <div style={s.section}>
            <div style={s.sectionHeader} onClick={() => toggleSection('breakpoints')}>
              {expandedSections.breakpoints ? '▼' : '▶'} Breakpoints
              <span style={{ ...s.pill('#f38ba822'), color: '#f38ba8' }}>{breakpoints.length}</span>
            </div>
            {expandedSections.breakpoints && (
              <BreakpointList
                breakpoints={breakpoints}
                onToggle={onToggleBreakpoint ?? (() => {})}
                onRemove={onRemoveBreakpoint ?? (() => {})}
              />
            )}
          </div>
        </div>

        {/* Main: variables + console */}
        <div style={s.main}>
          <div style={s.sectionHeader} onClick={() => toggleSection('variables')} >
            {expandedSections.variables ? '▼' : '▶'} Variables
          </div>
          <div style={s.variablesPanel}>
            {variables.length === 0
              ? <div style={{ color: '#444' }}>No variables in scope</div>
              : variables.map((v, i) => <VarRow key={i} variable={v} />)
            }
          </div>

          {/* Console output */}
          <div style={s.console}>
            {consoleEntries.map((e, i) => (
              <div key={i} style={{ color: e.kind === 'error' ? '#f38ba8' : e.kind === 'input' ? '#89b4fa' : '#a6e3a1' }}>
                {e.text}
              </div>
            ))}
          </div>

          {/* Console input */}
          <div style={s.consoleInput}>
            <span style={{ color: '#585b70', padding: '6px 4px 6px 10px' }}>›</span>
            <input
              id="dbg-console-input"
              style={s.inputField}
              placeholder="Evaluate expression…"
              value={consoleInput}
              onChange={(e) => setConsoleInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleEval(); }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
