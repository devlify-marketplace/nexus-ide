import React from 'react';
import { Tabs } from '../components/Tabs';
import { SplitView } from '../components/SplitView';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { Files, Terminal, Play, Settings, RefreshCw, Cpu } from 'lucide-react';

export const WorkspaceArea: React.FC = () => {
  const folders = useWorkspaceStore((s) => s.folders);
  const activeFile = useWorkspaceStore((s) => s.activeFile);
  const setActiveFile = useWorkspaceStore((s) => s.setActiveFile);

  // Construct active tabs list from store state
  const openTabs = activeFile ? [{ id: activeFile, label: activeFile.split('/').pop() || '' }] : [];

  const handleTabClose = () => {
    setActiveFile(null);
  };

  const renderWelcomeScreen = () => (
    <div className="flex-1 h-full bg-nexus-bg-app flex flex-col items-center justify-center p-8 select-none text-center">
      <div className="w-16 h-16 rounded-xl bg-nexus-bg-sidebar border border-nexus-border flex items-center justify-center text-nexus-accent text-3xl font-extrabold shadow-xl mb-4">
        N
      </div>
      <h2 className="text-base font-bold text-nexus-text-bright">Nexus IDE</h2>
      <p className="text-xs text-nexus-text-muted max-w-xs mt-1 leading-relaxed">
        AI-Native Integrated Development Environment. Click any file in the Explorer sidebar to open and edit.
      </p>

      <div className="grid grid-cols-2 gap-3 mt-6 max-w-sm w-full">
        <div 
          onClick={() => setActiveFile('/root/src/main.rs')}
          className="bg-nexus-bg-sidebar border border-nexus-border rounded p-3 text-left hover:border-nexus-accent/40 transition-colors cursor-pointer"
        >
          <Files className="h-4 w-4 text-nexus-accent mb-1" />
          <h4 className="text-[11px] font-semibold text-nexus-text-bright">Open main.rs</h4>
          <p className="text-[9px] text-nexus-text-muted mt-0.5">Start editing core entry file</p>
        </div>
        <div 
          onClick={() => setActiveFile('/root/README.md')}
          className="bg-nexus-bg-sidebar border border-nexus-border rounded p-3 text-left hover:border-nexus-accent/40 transition-colors cursor-pointer"
        >
          <Terminal className="h-4 w-4 text-nexus-accent mb-1" />
          <h4 className="text-[11px] font-semibold text-nexus-text-bright">Open README.md</h4>
          <p className="text-[9px] text-nexus-text-muted mt-0.5">View workspace project documentation</p>
        </div>
      </div>

      <div className="flex flex-col items-center gap-1.5 mt-8 text-[10px] text-nexus-text-muted">
        <div className="flex items-center gap-4">
          <span>Show Command Palette</span>
          <kbd className="px-1.5 py-0.5 bg-nexus-bg-sidebar border border-nexus-border rounded">⌘P</kbd>
        </div>
        <div className="flex items-center gap-4">
          <span>Toggle Sidebar Panel</span>
          <kbd className="px-1.5 py-0.5 bg-nexus-bg-sidebar border border-nexus-border rounded">⌘B</kbd>
        </div>
      </div>
    </div>
  );

  const getFileContents = (path: string) => {
    if (path.endsWith('main.rs')) {
      return `use std::sync::Arc;\nuse nexus_core::Engine;\n\n#[tokio::main]\nasync fn main() -> Result<(), Box<dyn std::error::Error>> {\n    let engine = Arc::new(Engine::new());\n    engine.bootstrap().await?;\n    println!("Nexus IDE v1.0 Engine online!");\n    Ok(())\n}`;
    }
    if (path.endsWith('auth.rs')) {
      return `pub struct AuthManager {\n    jwt_secret: String,\n}\n\nimpl AuthManager {\n    pub fn verify_token(&self, token: &str) -> bool {\n        !token.is_empty()\n    }\n}`;
    }
    if (path.endsWith('Cargo.toml')) {
      return `[package]\nname = "nexus-core-backend"\nversion = "1.0.0"\nedition = "2021"\n\n[dependencies]\ntokio = { version = "1.32", features = ["full"] }\naxum = "0.7"`;
    }
    return `// Code Editor: ${path}\n// Double-click or type to edit code...`;
  };

  const renderFileEditorPlaceholder = (path: string) => (
    <div className="flex-1 h-full bg-nexus-bg-app flex flex-col overflow-hidden">
      {/* Breadcrumbs */}
      <div className="h-7 border-b border-nexus-border bg-nexus-bg-app flex items-center px-3 text-[10px] text-nexus-text-muted select-none">
        <span>workspace</span>
        <span className="mx-1.5">/</span>
        <span className="text-nexus-text-normal font-medium">{path.replace('/root/', '')}</span>
      </div>

      {/* Interactive Code Editor Component */}
      <div className="flex-1 p-4 font-mono text-xs text-nexus-text-bright leading-relaxed overflow-auto bg-[#1e1e1e]">
        <textarea
          defaultValue={getFileContents(path)}
          className="w-full h-full bg-transparent text-nexus-text-bright outline-none font-mono text-xs resize-none"
          spellCheck={false}
        />
      </div>
    </div>
  );


  return (
    <div className="flex-1 h-full flex flex-col overflow-hidden bg-nexus-bg-app">
      {openTabs.length > 0 && (
        <Tabs
          items={openTabs}
          activeId={activeFile}
          onTabSelect={setActiveFile}
          onTabClose={handleTabClose}
        />
      )}
      <div className="flex-1 overflow-hidden">
        {activeFile ? renderFileEditorPlaceholder(activeFile) : renderWelcomeScreen()}
      </div>
    </div>
  );
};
