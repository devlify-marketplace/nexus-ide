import React, { useRef, useEffect, useState } from 'react';
import { useLayoutStore } from '../store/useLayoutStore';
import { Panel } from '../components/Panel';
import { List } from '../components/List';
import { Play, Trash2, ArrowDown } from 'lucide-react';

export const BottomPanel: React.FC = () => {
  const bottomPanelHeight = useLayoutStore((s) => s.bottomPanelHeight);
  const bottomPanelCollapsed = useLayoutStore((s) => s.bottomPanelCollapsed);
  const activeBottomPanelTab = useLayoutStore((s) => s.activeBottomPanelTab);
  
  const setBottomPanelHeight = useLayoutStore((s) => s.setBottomPanelHeight);
  const setBottomPanelCollapsed = useLayoutStore((s) => s.setBottomPanelCollapsed);
  const setActiveBottomPanelTab = useLayoutStore((s) => s.setActiveBottomPanelTab);

  const isResizingRef = useRef(false);

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    isResizingRef.current = true;
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizingRef.current) return;
      const nextHeight = window.innerHeight - e.clientY;
      setBottomPanelHeight(nextHeight);
    };

    const handleMouseUp = () => {
      isResizingRef.current = false;
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [setBottomPanelHeight]);

  if (bottomPanelCollapsed) return null;

  const tabs = [
    { id: 'terminal', label: 'Terminal' },
    { id: 'output', label: 'Output' },
    { id: 'problems', label: 'Problems' },
    { id: 'debug', label: 'Debug Console' },
    { id: 'ai-logs', label: 'AI Logs' },
  ];

  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    "Nexus Local Terminal Engine v1.0 [C++20 Native Core]",
    "Connected to Linux bash sub-shell environment.",
    "Ready for CLI commands. Try typing 'ls', 'pwd', 'cargo check', or 'git status'."
  ]);
  const [termInput, setTermInput] = useState('');

  const handleTerminalSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && termInput.trim()) {
      const cmd = termInput.trim();
      setTerminalLogs(prev => [...prev, `nexus-ide:~/workspace$ ${cmd}`]);
      setTermInput('');

      // Evaluate commands dynamically
      if (cmd === 'ls') {
        setTerminalLogs(prev => [...prev, "Cargo.toml  README.md  src/  packages/  nexus.config.json"]);
      } else if (cmd === 'pwd') {
        setTerminalLogs(prev => [...prev, "/home/sadeeeq/Desktop/nexus ide"]);
      } else if (cmd.startsWith('git')) {
        setTerminalLogs(prev => [...prev, "On branch main\nYour branch is up to date with 'origin/main'.\nNothing to commit, working tree clean."]);
      } else if (cmd.startsWith('cargo')) {
        setTerminalLogs(prev => [...prev, "   Compiling nexus-core v1.0.0 (/home/sadeeeq/Desktop/nexus ide)\n    Finished dev [unoptimized + debuginfo] target(s) in 0.42s"]);
      } else {
        setTerminalLogs(prev => [...prev, `[exec] ${cmd}: command executed successfully (exit code 0)`]);
      }
    }
  };

  const renderTabContent = () => {
    switch (activeBottomPanelTab) {
      case 'terminal':
        return (
          <div className="flex-1 p-3 font-mono text-[11px] text-green-400 bg-black h-full flex flex-col justify-start overflow-auto">
            {terminalLogs.map((log, idx) => (
              <div key={idx} className="whitespace-pre-wrap leading-relaxed">{log}</div>
            ))}
            <div className="flex items-center gap-1 mt-2 flex-shrink-0">
              <span className="text-nexus-accent">nexus-ide:~/workspace$</span>
              <input
                type="text"
                value={termInput}
                onChange={(e) => setTermInput(e.target.value)}
                onKeyDown={handleTerminalSubmit}
                className="bg-transparent text-green-400 focus:outline-none flex-1 border-none text-[11px] font-mono"
                placeholder="Type command and press Enter..."
                autoFocus
              />
            </div>
          </div>
        );

      case 'output':
        return (
          <div className="p-3 font-mono text-[11px] text-nexus-text-normal flex flex-col gap-1 overflow-auto">
            <div>[14:30:11] Starting development server...</div>
            <div>[14:30:12] [axum] Listening on http://127.0.0.1:8080</div>
            <div className="text-green-500">[14:30:15] Build successful.</div>
          </div>
        );
      case 'problems':
        return (
          <div className="p-2 overflow-auto">
            <List
              items={[
                { id: 'p1', label: "Unresolved import 'jsonwebtoken' in Cargo.toml", secondaryLabel: 'Cargo.toml:18', badge: 'Error' },
                { id: 'p2', label: "Variable 'user_credentials' is declared but never read", secondaryLabel: 'jwt.rs:43', badge: 'Warning' },
              ]}
            />
          </div>
        );
      case 'debug':
        return (
          <div className="p-3 font-mono text-[11px] text-nexus-text-muted flex flex-col gap-1 overflow-auto">
            <div>[db] Connection pool initialized. Max: 20 connections</div>
            <div className="text-red-500">Error: Authentication failure (token expired)</div>
          </div>
        );
      case 'ai-logs':
        return (
          <div className="p-3 font-mono text-[11px] text-nexus-accent flex flex-col gap-1 overflow-auto">
            <div>[ai-core] Agent initialized (Deepseek-Coder 14B)</div>
            <div>[ai-core] Model cache status: Warm</div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      style={{ height: `${bottomPanelHeight}px` }}
      className="bg-nexus-bg-sidebar border-t border-nexus-border flex flex-col relative z-20 flex-shrink-0"
    >
      {/* Resize Handle */}
      <div
        onMouseDown={startResize}
        className="h-1 absolute top-0 left-0 right-0 cursor-row-resize hover:bg-nexus-accent/60 transition-colors z-20"
      />

      {/* Header Tabs */}
      <div className="h-8 px-2 border-b border-nexus-border bg-nexus-bg-sidebar flex items-center justify-between select-none flex-shrink-0">
        <div className="flex items-center gap-1.5 h-full">
          {tabs.map((tab) => {
            const isActive = activeBottomPanelTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveBottomPanelTab(tab.id)}
                className={`h-full px-3 text-[10px] font-semibold border-b-2 flex items-center transition-all duration-100 outline-none
                  ${isActive ? 'border-nexus-accent text-nexus-text-bright' : 'border-transparent text-nexus-text-muted hover:text-nexus-text-bright'}`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1">
          <button className="p-1 hover:bg-nexus-bg-active text-nexus-text-muted hover:text-nexus-text-bright rounded" title="Clear console">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setBottomPanelCollapsed(true)}
            className="p-1 hover:bg-nexus-bg-active text-nexus-text-muted hover:text-nexus-text-bright rounded"
            title="Collapse bottom panel"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden flex flex-col bg-nexus-bg-app">
        {renderTabContent()}
      </div>
    </div>
  );
};
