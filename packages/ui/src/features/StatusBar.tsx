import React, { useState, useEffect } from 'react';
import { useGitStore } from '../store/useGitStore';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { GitBranch, Cloud, Check, Cpu, HardDrive, Sparkles } from 'lucide-react';

export const StatusBar: React.FC = () => {
  const branchName = useGitStore((s) => s.branchName);
  const activeFile = useWorkspaceStore((s) => s.activeFile);
  
  const [cpuUsage, setCpuUsage] = useState(12);
  const [memoryUsage, setMemoryUsage] = useState(256);

  useEffect(() => {
    const timer = setInterval(() => {
      // Simulate slight fluctuations in CPU/Memory
      setCpuUsage((prev) => Math.max(2, Math.min(95, prev + Math.floor(Math.random() * 7) - 3)));
      setMemoryUsage((prev) => Math.max(120, Math.min(1024, prev + Math.floor(Math.random() * 9) - 4)));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const language = activeFile ? (activeFile.endsWith('.rs') ? 'Rust' : activeFile.endsWith('.toml') ? 'TOML' : 'Markdown') : 'Plaintext';

  return (
    <footer className="h-6 bg-nexus-bg-sidebar border-t border-nexus-border flex items-center justify-between px-3 text-[10px] text-nexus-text-muted select-none z-30 flex-shrink-0">
      {/* Left side */}
      <div className="flex items-center gap-4">
        {/* Git Branch */}
        <div className="flex items-center gap-1 hover:text-nexus-text-bright cursor-pointer transition-colors">
          <GitBranch className="h-3 w-3 text-nexus-accent" />
          <span>{branchName}</span>
        </div>

        {/* Sync status */}
        <div className="flex items-center gap-1">
          <Cloud className="h-3 w-3 text-green-500" />
          <span className="hidden sm:inline">Connected to Cloud Sync</span>
        </div>
      </div>

      {/* Center side: AI partner engine name */}
      <div className="flex items-center gap-1 hover:text-nexus-text-bright cursor-pointer transition-colors">
        <Sparkles className="h-3 w-3 text-nexus-accent animate-pulse" />
        <span>Ollama: Deepseek 14B</span>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Resource Monitor */}
        <div className="flex items-center gap-3 hidden md:flex border-r border-nexus-border pr-4">
          <div className="flex items-center gap-1">
            <Cpu className="h-3 w-3 text-nexus-text-muted" />
            <span>CPU: {cpuUsage}%</span>
          </div>
          <div className="flex items-center gap-1">
            <HardDrive className="h-3 w-3 text-nexus-text-muted" />
            <span>MEM: {memoryUsage}MB</span>
          </div>
        </div>

        {/* Programming language */}
        <div className="hover:text-nexus-text-bright cursor-pointer transition-colors">
          <span>{language}</span>
        </div>

        {/* Encoding / Line endings */}
        <div className="hidden sm:block">
          <span>UTF-8</span>
        </div>
        <div className="hidden sm:block">
          <span>LF</span>
        </div>
        
        {/* Status Check */}
        <div className="flex items-center gap-0.5 text-green-500 font-bold">
          <Check className="h-3 w-3" />
          <span>Ready</span>
        </div>
      </div>
    </footer>
  );
};
