import React from 'react';
import { useLayoutStore } from '../store/useLayoutStore';
import { Tooltip } from '../components/Tooltip';
import {
  Files, Search, GitBranch, Bug, Blocks, Sparkles, Terminal, Database, Cpu, Settings
} from 'lucide-react';

export const ActivityBar: React.FC = () => {
  const activeSidebarTab = useLayoutStore((s) => s.activeSidebarTab);
  const sidebarCollapsed = useLayoutStore((s) => s.sidebarCollapsed);
  const setActiveSidebarTab = useLayoutStore((s) => s.setActiveSidebarTab);

  const topItems = [
    { id: 'explorer', label: 'Explorer', icon: <Files className="h-5 w-5" /> },
    { id: 'search', label: 'Search Code', icon: <Search className="h-5 w-5" /> },
    { id: 'git', label: 'Source Control', icon: <GitBranch className="h-5 w-5" /> },
    { id: 'debug', label: 'Run & Debug', icon: <Bug className="h-5 w-5" /> },
    { id: 'extensions', label: 'Extensions', icon: <Blocks className="h-5 w-5" /> },
    { id: 'ai', label: 'AI Partner', icon: <Sparkles className="h-5 w-5" /> },
    { id: 'terminal-tab', label: 'Terminal Sessions', icon: <Terminal className="h-5 w-5" /> },
    { id: 'databases', label: 'Databases', icon: <Database className="h-5 w-5" /> },
    { id: 'apis', label: 'API Studio', icon: <Cpu className="h-5 w-5" /> },
  ];

  const bottomItems = [
    { id: 'settings', label: 'Settings', icon: <Settings className="h-5 w-5" /> },
  ];

  const renderButton = (item: { id: string; label: string; icon: React.ReactNode }) => {
    const isActive = activeSidebarTab === item.id && !sidebarCollapsed;
    return (
      <Tooltip key={item.id} text={item.label} position="right">
        <button
          onClick={() => setActiveSidebarTab(item.id)}
          className={`relative w-12 h-12 flex items-center justify-center transition-all duration-150 outline-none
            ${isActive ? 'text-nexus-accent' : 'text-nexus-text-muted hover:text-nexus-text-bright'}`}
          aria-label={item.label}
        >
          {item.icon}
          {/* Active left indicator bar */}
          {isActive && (
            <div className="absolute left-0 top-1/4 bottom-1/4 w-0.5 bg-nexus-accent rounded-r" />
          )}
        </button>
      </Tooltip>
    );
  };

  return (
    <nav className="w-12 bg-nexus-bg-sidebar border-r border-nexus-border flex flex-col justify-between select-none z-30 flex-shrink-0">
      {/* Top Navigation Icons */}
      <div className="flex flex-col items-center py-1">
        {topItems.map(renderButton)}
      </div>

      {/* Bottom Settings Icon */}
      <div className="flex flex-col items-center py-1">
        {bottomItems.map(renderButton)}
      </div>
    </nav>
  );
};
