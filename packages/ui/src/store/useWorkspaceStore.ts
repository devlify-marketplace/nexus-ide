import { create } from 'zustand';

export interface IWorkspaceFolder {
  path: string;
  name: string;
  uri: string;
}

export interface IWorkspaceStore {
  folders: IWorkspaceFolder[];
  recentFiles: string[];
  activeFile: string | null;
  expandedNodes: Set<string>;
  
  // Actions
  setFolders: (folders: IWorkspaceFolder[]) => void;
  setRecentFiles: (files: string[]) => void;
  setActiveFile: (file: string | null) => void;
  toggleNodeExpanded: (path: string) => void;
}

export const useWorkspaceStore = create<IWorkspaceStore>((set) => ({
  folders: [],
  recentFiles: [],
  activeFile: null,
  expandedNodes: new Set<string>(),
  
  setFolders: (folders) => set({ folders }),
  setRecentFiles: (recentFiles) => set({ recentFiles }),
  setActiveFile: (activeFile) => set({ activeFile }),
  toggleNodeExpanded: (path) => set((state) => {
    const next = new Set(state.expandedNodes);
    if (next.has(path)) {
      next.delete(path);
    } else {
      next.add(path);
    }
    return { expandedNodes: next };
  }),
}));
