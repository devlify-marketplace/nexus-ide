/**
 * @nexus/terminal — UI: TerminalPanel
 * React component that renders an xterm.js terminal and bridges it to a
 * TerminalSession via XtermAdapter.
 *
 * Dependencies injected at runtime (Electron renderer or browser):
 *   - xterm  (Terminal class)
 *   - xterm-addon-fit (FitAddon)
 */

import React, { useEffect, useRef, useCallback } from 'react';

// ─── Types (matching xterm.js public API without importing xterm) ─────────────

interface ITerminal {
  open(el: HTMLElement): void;
  write(data: string | Uint8Array): void;
  resize(cols: number, rows: number): void;
  onData(handler: (data: string) => void): { dispose(): void };
  onResize(handler: (sz: { cols: number; rows: number }) => void): { dispose(): void };
  loadAddon(addon: any): void;
  dispose(): void;
}
interface IFitAddon { fit(): void; }

declare global {
  interface Window {
    Terminal?: new (opts?: Record<string, any>) => ITerminal;
    FitAddon?: new () => IFitAddon;
    nexusTerminalSessions?: Map<string, any>;
  }
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles: Record<string, React.CSSProperties> = {
  root: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    background: '#0d0d0d',
    color: '#e0e0e0',
    fontFamily: '"Cascadia Code", "Fira Code", "JetBrains Mono", monospace',
    fontSize: '13px',
  },
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.35rem 0.75rem',
    background: '#1a1a1a',
    borderBottom: '1px solid #2a2a2a',
    flexShrink: 0,
  },
  tabBar: {
    display: 'flex',
    gap: '0.25rem',
    flex: 1,
  },
  tab: {
    padding: '0.2rem 0.8rem',
    borderRadius: '4px 4px 0 0',
    background: '#252525',
    color: '#888',
    cursor: 'pointer',
    fontSize: '12px',
    border: 'none',
    transition: 'background 0.15s',
  },
  tabActive: {
    background: '#0d0d0d',
    color: '#e0e0e0',
    borderBottom: '2px solid #7c6af7',
  },
  iconBtn: {
    background: 'none',
    border: 'none',
    color: '#888',
    cursor: 'pointer',
    padding: '0.2rem 0.4rem',
    borderRadius: '3px',
    fontSize: '14px',
    transition: 'color 0.15s, background 0.15s',
  },
  terminalContainer: {
    flex: 1,
    overflow: 'hidden',
    padding: '4px',
  },
  statusBar: {
    padding: '0.15rem 0.75rem',
    background: '#1a1a1a',
    borderTop: '1px solid #2a2a2a',
    fontSize: '11px',
    color: '#555',
    display: 'flex',
    justifyContent: 'space-between',
    flexShrink: 0,
  },
};

// ─── Props ───────────────────────────────────────────────────────────────────

export interface TerminalTab {
  id: string;
  label: string;
  shell?: string;
}

export interface TerminalPanelProps {
  /** Initial set of terminal tabs to show */
  tabs?: TerminalTab[];
  /** Called when user requests a new terminal */
  onNewTerminal?: () => TerminalTab;
  /** Called when a terminal tab is closed */
  onCloseTerminal?: (id: string) => void;
  /** Called when data is typed in the terminal (for routing to PTY) */
  onInput?: (sessionId: string, data: string) => void;
  /** PTY output to render — call imperatively via ref or context */
  className?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const TerminalPanel: React.FC<TerminalPanelProps> = ({
  tabs: initialTabs,
  onNewTerminal,
  onCloseTerminal,
  onInput,
  className,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const terminalRef  = useRef<ITerminal | null>(null);
  const fitAddonRef  = useRef<IFitAddon | null>(null);
  const inputDisposableRef = useRef<{ dispose(): void } | null>(null);

  const [tabs, setTabs] = React.useState<TerminalTab[]>(
    initialTabs ?? [{ id: 'default', label: 'Terminal 1' }]
  );
  const [activeTabId, setActiveTabId] = React.useState<string>(tabs[0]?.id ?? 'default');
  const [status, setStatus] = React.useState('Ready');

  // ── xterm.js initialisation ─────────────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current) return;

    const TerminalClass = window.Terminal;
    const FitAddonClass = window.FitAddon;

    if (!TerminalClass) {
      // Graceful degradation when xterm.js is not available in this context
      const el = containerRef.current;
      el.innerHTML = '<pre style="color:#888;padding:8px">xterm.js not loaded in this environment.</pre>';
      return;
    }

    const term: ITerminal = new TerminalClass({
      theme: {
        background: '#0d0d0d',
        foreground: '#e0e0e0',
        cursor: '#7c6af7',
        selectionBackground: '#7c6af755',
        black: '#1e1e1e', red: '#f38ba8', green: '#a6e3a1',
        yellow: '#f9e2af', blue: '#89b4fa', magenta: '#cba6f7',
        cyan: '#89dceb', white: '#cdd6f4',
      },
      fontFamily: '"Cascadia Code", "Fira Code", monospace',
      fontSize: 13,
      cursorBlink: true,
      scrollback: 5000,
      allowProposedApi: true,
    });

    term.open(containerRef.current);

    if (FitAddonClass) {
      const fitAddon = new FitAddonClass();
      term.loadAddon(fitAddon);
      fitAddon.fit();
      fitAddonRef.current = fitAddon;
    }

    // Route user input to parent
    inputDisposableRef.current = term.onData((data) => {
      onInput?.(activeTabId, data);
    });

    terminalRef.current = term;
    setStatus(`Session: ${activeTabId}`);

    // Write a welcome banner
    term.write('\r\n  \x1b[35m⬡\x1b[0m \x1b[1mNexus Terminal\x1b[0m\r\n\r\n');

    return () => {
      inputDisposableRef.current?.dispose();
      term.dispose();
      terminalRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTabId]);

  // ── Resize observer ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver(() => fitAddonRef.current?.fit());
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleNewTab = useCallback(() => {
    const tab = onNewTerminal?.() ?? {
      id: `term-${Date.now()}`,
      label: `Terminal ${tabs.length + 1}`,
    };
    setTabs((prev) => [...prev, tab]);
    setActiveTabId(tab.id);
  }, [onNewTerminal, tabs.length]);

  const handleCloseTab = useCallback((id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onCloseTerminal?.(id);
    setTabs((prev) => {
      const next = prev.filter((t) => t.id !== id);
      if (activeTabId === id && next.length > 0) setActiveTabId(next[next.length - 1].id);
      return next;
    });
  }, [activeTabId, onCloseTerminal]);

  const handleClear = useCallback(() => {
    terminalRef.current?.write('\x1b[2J\x1b[H');
  }, []);

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div style={{ ...styles.root }} className={className}>
      {/* Toolbar */}
      <div style={styles.toolbar}>
        <div style={styles.tabBar}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              id={`terminal-tab-${tab.id}`}
              style={{ ...styles.tab, ...(tab.id === activeTabId ? styles.tabActive : {}) }}
              onClick={() => setActiveTabId(tab.id)}
            >
              {tab.label}
              <span
                style={{ marginLeft: '0.4rem', opacity: 0.5, fontSize: '10px' }}
                onClick={(e) => handleCloseTab(tab.id, e)}
              >✕</span>
            </button>
          ))}
        </div>
        <button id="terminal-btn-new"   style={styles.iconBtn} onClick={handleNewTab} title="New Terminal">＋</button>
        <button id="terminal-btn-clear" style={styles.iconBtn} onClick={handleClear}  title="Clear">⌫</button>
      </div>

      {/* xterm.js mount point */}
      <div ref={containerRef} style={styles.terminalContainer} />

      {/* Status bar */}
      <div style={styles.statusBar}>
        <span>{status}</span>
        <span>zsh · UTF-8</span>
      </div>
    </div>
  );
};
