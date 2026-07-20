import { create } from 'zustand';

export interface IThemeInfo {
  id: string;
  name: string;
  kind: 'dark' | 'light' | 'high-contrast';
}

export interface IThemeStore {
  activeThemeId: string;
  themes: IThemeInfo[];
  setActiveThemeId: (id: string) => void;
  setThemes: (themes: IThemeInfo[]) => void;
}

export const useThemeStore = create<IThemeStore>((set) => ({
  activeThemeId: 'nexus-dark',
  themes: [
    { id: 'nexus-dark', name: 'Nexus Dark', kind: 'dark' },
    { id: 'nexus-light', name: 'Nexus Light', kind: 'light' },
  ],
  setActiveThemeId: (activeThemeId) => set({ activeThemeId }),
  setThemes: (themes) => set({ themes }),
}));
