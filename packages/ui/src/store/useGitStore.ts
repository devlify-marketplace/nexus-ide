import { create } from 'zustand';

export interface IGitFileChange {
  path: string;
  status: 'modified' | 'added' | 'deleted' | 'untracked' | 'conflicted';
}

export interface IGitStore {
  branchName: string;
  changes: IGitFileChange[];
  commitMessage: string;
  
  // Actions
  setBranchName: (name: string) => void;
  setChanges: (changes: IGitFileChange[]) => void;
  setCommitMessage: (msg: string) => void;
}

export const useGitStore = create<IGitStore>((set) => ({
  branchName: 'main',
  changes: [],
  commitMessage: '',
  
  setBranchName: (branchName) => set({ branchName }),
  setChanges: (changes) => set({ changes }),
  setCommitMessage: (commitMessage) => set({ commitMessage }),
}));
