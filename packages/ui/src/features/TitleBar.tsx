import React from 'react';
import { WindowService } from '../services/WindowService';
import { LayoutService } from '../services/LayoutService';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { useNotificationStore } from '../store/useNotificationStore';
import { Search, Bell, Settings, Terminal, Maximize2, Minimize2, X, FolderGit, User, Shield } from 'lucide-react';

export const TitleBar: React.FC = () => {
  const folders = useWorkspaceStore((s) => s.folders);
  const notifications = useNotificationStore((s) => s.notifications);
  const activeWorkspaceName = folders.length > 0 ? folders[0].name : 'No Workspace Open';

  return (
    <header className="h-10 bg-nexus-bg-sidebar border-b border-nexus-border flex items-center justify-between px-3 select-none text-nexus-text-normal z-40 flex-shrink-0">
      {/* Left: Window dots (Mac style) and Logo */}
      <div className="flex items-center gap-3">
        {/* Custom Window Controls (Mac OS Look) */}
        <div className="flex items-center gap-1.5 mr-2">
          <button
            onClick={WindowService.close}
            className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center text-[8px] text-red-950 font-bold opacity-80 hover:opacity-100 transition-all"
            title="Close"
          >
            <X className="h-2 w-2 stroke-[4]" />
          </button>
          <button
            onClick={WindowService.minimize}
            className="w-3 h-3 rounded-full bg-yellow-500 hover:bg-yellow-600 flex items-center justify-center text-[8px] text-yellow-950 font-bold opacity-80 hover:opacity-100 transition-all"
            title="Minimize"
          >
            <Minimize2 className="h-2 w-2 stroke-[4]" />
          </button>
          <button
            onClick={WindowService.maximize}
            className="w-3 h-3 rounded-full bg-green-500 hover:bg-green-600 flex items-center justify-center text-[8px] text-green-950 font-bold opacity-80 hover:opacity-100 transition-all"
            title="Maximize"
          >
            <Maximize2 className="h-2 w-2 stroke-[4]" />
          </button>
        </div>

        {/* Logo */}
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded bg-nexus-accent flex items-center justify-center text-nexus-bg-app font-bold text-xs select-none">
            N
          </div>
          <span className="text-xs font-bold text-nexus-text-bright tracking-wider">
            NEXUS <span className="text-nexus-accent text-[9px] font-black">IDE</span>
          </span>
        </div>

        {/* Workspace selector indicator */}
        <div className="h-4 w-[1px] bg-nexus-border mx-1" />
        <div className="flex items-center gap-1.5 text-[11px] text-nexus-text-muted hover:text-nexus-text-normal cursor-pointer transition-colors max-w-[200px]">
          <FolderGit className="h-3.5 w-3.5 text-nexus-accent flex-shrink-0" />
          <span className="truncate font-semibold">{activeWorkspaceName}</span>
        </div>
      </div>

      {/* Center: Global Search */}
      <div className="flex-1 max-w-lg mx-4">
        <div className="relative flex items-center w-full group">
          <Search className="absolute left-2.5 h-3.5 w-3.5 text-nexus-text-muted group-focus-within:text-nexus-accent transition-colors" />
          <input
            type="text"
            placeholder="Search code, commands, or ask Nexus... (Cmd+P)"
            className="w-full bg-nexus-bg-app border border-nexus-border rounded px-8 py-1 text-xs text-nexus-text-bright placeholder-nexus-text-muted focus:border-nexus-accent focus:ring-1 focus:ring-nexus-accent outline-none transition-all duration-150"
          />
          <span className="absolute right-2.5 px-1 py-0.5 text-[9px] font-mono bg-nexus-bg-active text-nexus-text-muted border border-nexus-border rounded select-none">
            ⌘P
          </span>
        </div>
      </div>

      {/* Right: Actions and Info */}
      <div className="flex items-center gap-3">
        {/* Notifications toast handler */}
        <button
          onClick={() => LayoutService.setSidebarTab('settings')}
          className="relative p-1 hover:bg-nexus-bg-active rounded text-nexus-text-muted hover:text-nexus-text-bright transition-colors"
          title="Notifications"
        >
          <Bell className="h-4 w-4" />
          {notifications.length > 0 && (
            <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-nexus-accent rounded-full ring-2 ring-nexus-bg-sidebar animate-ping" />
          )}
        </button>

        {/* User profile */}
        <div className="flex items-center gap-2 hover:bg-nexus-bg-active px-2 py-0.5 rounded cursor-pointer transition-colors">
          <div className="w-5 h-5 rounded-full bg-nexus-bg-active border border-nexus-accent/30 flex items-center justify-center text-nexus-text-bright text-[10px] font-bold">
            U
          </div>
          <span className="text-[10px] text-nexus-text-muted hidden md:inline">Sadiq</span>
        </div>

        {/* Settings Button */}
        <button
          onClick={() => LayoutService.setSidebarTab('settings')}
          className="p-1 hover:bg-nexus-bg-active rounded text-nexus-text-muted hover:text-nexus-text-bright transition-colors"
          title="Open Settings"
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};
