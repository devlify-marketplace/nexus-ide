import React, { useRef, useEffect, useState } from 'react';
import { useLayoutStore } from '../store/useLayoutStore';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { useThemeStore } from '../store/useThemeStore';
import { ThemeService } from '../services/ThemeService';
import { Panel } from '../components/Panel';
import { TreeView, ITreeNode } from '../components/TreeView';
import { List } from '../components/List';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Dropdown } from '../components/Dropdown';
import { Files, Search, FolderPlus, FilePlus, RefreshCw, Sparkles, Database, Bug, Cpu } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const sidebarWidth = useLayoutStore((s) => s.sidebarWidth);
  const sidebarCollapsed = useLayoutStore((s) => s.sidebarCollapsed);
  const activeSidebarTab = useLayoutStore((s) => s.activeSidebarTab);
  
  const setSidebarWidth = useLayoutStore((s) => s.setSidebarWidth);
  const setSidebarCollapsed = useLayoutStore((s) => s.setSidebarCollapsed);
  
  const folders = useWorkspaceStore((s) => s.folders);
  const expandedNodes = useWorkspaceStore((s) => s.expandedNodes);
  const activeFile = useWorkspaceStore((s) => s.activeFile);
  const toggleNodeExpanded = useWorkspaceStore((s) => s.toggleNodeExpanded);
  const setActiveFile = useWorkspaceStore((s) => s.setActiveFile);

  // Auto expand root directories on initial render
  useEffect(() => {
    toggleNodeExpanded('/root');
    toggleNodeExpanded('/root/src');
    toggleNodeExpanded('/root/packages');
  }, []);


  const activeThemeId = useThemeStore((s) => s.activeThemeId);
  const themes = useThemeStore((s) => s.themes);

  const isResizingRef = useRef(false);

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    isResizingRef.current = true;
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizingRef.current) return;
      const nextWidth = e.clientX - 48; // Account for ActivityBar width
      setSidebarWidth(nextWidth);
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
  }, [setSidebarWidth]);

  if (sidebarCollapsed) return null;

  // Expanded Interactive Tree Structure for Explorer
  const fileTree: ITreeNode[] = [
    {
      path: '/root',
      name: 'nexus-core-backend',
      type: 'directory',
      children: [
        {
          path: '/root/src',
          name: 'src',
          type: 'directory',
          children: [
            { path: '/root/src/main.rs', name: 'main.rs', type: 'file' },
            { path: '/root/src/auth.rs', name: 'auth.rs', type: 'file' },
            { path: '/root/src/config.rs', name: 'config.rs', type: 'file' },
            { path: '/root/src/workspace.rs', name: 'workspace.rs', type: 'file' },
            { path: '/root/src/lsp_server.rs', name: 'lsp_server.rs', type: 'file' },
          ]
        },
        {
          path: '/root/packages',
          name: 'packages',
          type: 'directory',
          children: [
            { path: '/root/packages/ui.ts', name: 'ui.ts', type: 'file' },
            { path: '/root/packages/ai_agent.ts', name: 'ai_agent.ts', type: 'file' },
          ]
        },
        { path: '/root/Cargo.toml', name: 'Cargo.toml', type: 'file' },
        { path: '/root/README.md', name: 'README.md', type: 'file' },
        { path: '/root/nexus.config.json', name: 'nexus.config.json', type: 'file' }
      ]
    }
  ];


  const handleNodeClick = (node: ITreeNode) => {
    if (node.type === 'file') {
      setActiveFile(node.path);
    }
  };

  // Panel rendering helper based on active tab
  const renderContent = () => {
    switch (activeSidebarTab) {
      case 'explorer':
        return (
          <Panel
            title="Explorer"
            icon={<Files className="h-4 w-4" />}
            actions={
              <div className="flex items-center gap-1">
                <button className="p-1 hover:bg-nexus-bg-active text-nexus-text-muted hover:text-nexus-text-bright rounded" title="New File">
                  <FilePlus className="h-3.5 w-3.5" />
                </button>
                <button className="p-1 hover:bg-nexus-bg-active text-nexus-text-muted hover:text-nexus-text-bright rounded" title="New Folder">
                  <FolderPlus className="h-3.5 w-3.5" />
                </button>
              </div>
            }
          >
            <div className="p-2">
              <TreeView
                nodes={fileTree}
                expandedNodes={expandedNodes}
                selectedPath={activeFile}
                onNodeClick={handleNodeClick}
                onNodeToggle={toggleNodeExpanded}
              />
            </div>
          </Panel>
        );

      case 'search':
        return (
          <Panel title="Search Code" icon={<Search className="h-4 w-4" />}>
            <div className="p-3 flex flex-col gap-3">
              <Input placeholder="Search text..." icon={<Search className="h-4 w-4" />} />
              <Input placeholder="Files to include (e.g. *.ts)" />
              <Button variant="primary" size="sm" className="w-full">
                Search Workspace
              </Button>
              <div className="text-[10px] text-nexus-text-muted text-center mt-4">
                Enter search criteria to scan files...
              </div>
            </div>
          </Panel>
        );

      case 'git':
        return (
          <Panel title="Source Control" icon={<RefreshCw className="h-4 w-4" />}>
            <div className="p-3 flex flex-col gap-3">
              <div className="text-xs text-nexus-text-normal font-semibold">Changes</div>
              <List
                items={[
                  { id: '1', label: 'src/main.rs', secondaryLabel: 'M', icon: <span className="text-yellow-500 font-bold">M</span> },
                  { id: '2', label: 'Cargo.toml', secondaryLabel: 'M', icon: <span className="text-yellow-500 font-bold">M</span> },
                ]}
              />
              <textarea
                placeholder="Commit message (Ctrl+Enter to commit)"
                className="w-full h-20 bg-nexus-bg-app border border-nexus-border rounded p-2 text-xs text-nexus-text-bright outline-none focus:border-nexus-accent placeholder-nexus-text-muted"
              />
              <Button variant="primary" size="sm" className="w-full">
                Commit & Push
              </Button>
            </div>
          </Panel>
        );

      case 'extensions':
        return (
          <Panel title="Extensions Marketplace">
            <div className="p-3 flex flex-col gap-2.5">
              <Input placeholder="Search extension registry..." />
              <Card title="Rust Analyzer" subtitle="Rust language server client" hoverable>
                <div className="flex items-center justify-between mt-1 text-[10px]">
                  <span className="text-nexus-text-muted">v2.1.0 • Installed</span>
                  <Button size="sm" variant="ghost" className="px-1 py-0.5 text-[10px]">
                    Disable
                  </Button>
                </div>
              </Card>
              <Card title="Copilot Duo" subtitle="AI engineering partner" hoverable>
                <div className="flex items-center justify-between mt-1 text-[10px]">
                  <span className="text-nexus-text-muted">v1.2.4 • Installed</span>
                  <Button size="sm" variant="ghost" className="px-1 py-0.5 text-[10px]">
                    Disable
                  </Button>
                </div>
              </Card>
            </div>
          </Panel>
        );

      case 'ai':
        return (
          <Panel title="AI Partner Panel" icon={<Sparkles className="h-4 w-4" />}>
            <div className="p-3 text-xs text-nexus-text-normal flex flex-col gap-2">
              <p className="leading-relaxed">
                Connect with the AI Engineering Partner. Run tests, generate components, or refactor codebase.
              </p>
              <Button variant="primary" size="sm" className="mt-2">
                Open Chat Assistant
              </Button>
            </div>
          </Panel>
        );

      case 'databases':
        return (
          <Panel title="Databases" icon={<Database className="h-4 w-4" />}>
            <div className="p-3 text-xs text-nexus-text-muted text-center">
              No database connections configured. Click 'Add Connection' to connect PostgreSQL, MySQL, or SQLite.
            </div>
          </Panel>
        );

      case 'apis':
        return (
          <Panel title="API Studio" icon={<Cpu className="h-4 w-4" />}>
            <div className="p-3 text-xs text-nexus-text-muted text-center">
              Define endpoints, mock responses, or execute API test collections.
            </div>
          </Panel>
        );

      case 'settings':
        return (
          <Panel title="Settings">
            <div className="p-3 flex flex-col gap-4">
              <Dropdown
                label="Active Color Theme"
                options={themes.map((t) => ({ value: t.id, label: t.name }))}
                value={activeThemeId}
                onChange={(e) => ThemeService.setTheme(e.target.value)}
              />

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-nexus-text-normal">Accessibility Options</span>
                <label className="flex items-center gap-2 text-xs text-nexus-text-normal cursor-pointer select-none">
                  <input type="checkbox" className="rounded bg-nexus-bg-app border-nexus-border focus:ring-nexus-accent text-nexus-accent" />
                  <span>Reduced Motion</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-nexus-text-normal cursor-pointer select-none mt-1">
                  <input type="checkbox" className="rounded bg-nexus-bg-app border-nexus-border focus:ring-nexus-accent text-nexus-accent" />
                  <span>High Contrast Mode</span>
                </label>
              </div>
            </div>
          </Panel>
        );

      default:
        return <div className="p-4 text-xs text-nexus-text-muted">Selection unavailable</div>;
    }
  };

  return (
    <div
      style={{ width: `${sidebarWidth}px` }}
      className="h-full bg-nexus-bg-sidebar border-r border-nexus-border flex relative flex-shrink-0"
    >
      {/* Sidebar Content */}
      <div className="flex-1 h-full overflow-hidden flex flex-col">
        {renderContent()}
      </div>

      {/* Resize Handle */}
      <div
        onMouseDown={startResize}
        className="w-1 absolute right-0 top-0 bottom-0 cursor-col-resize hover:bg-nexus-accent/60 transition-colors z-20"
      />
    </div>
  );
};
