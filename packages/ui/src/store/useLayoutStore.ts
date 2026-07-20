import { create } from 'zustand';

export interface ILayoutStore {
  sidebarWidth: number;
  sidebarCollapsed: boolean;
  activeSidebarTab: string;
  
  bottomPanelHeight: number;
  bottomPanelCollapsed: boolean;
  activeBottomPanelTab: string;
  
  rightPanelWidth: number;
  rightPanelCollapsed: boolean;
  activeRightPanelTab: string;
  
  zoomFactor: number;
  reducedMotion: boolean;
  highContrast: boolean;
  fontScale: number; // For adjustable text scaling
  
  // Actions
  setSidebarWidth: (width: number) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setActiveSidebarTab: (tab: string) => void;
  toggleSidebar: () => void;
  
  setBottomPanelHeight: (height: number) => void;
  setBottomPanelCollapsed: (collapsed: boolean) => void;
  setActiveBottomPanelTab: (tab: string) => void;
  toggleBottomPanel: () => void;
  
  setRightPanelWidth: (width: number) => void;
  setRightPanelCollapsed: (collapsed: boolean) => void;
  setActiveRightPanelTab: (tab: string) => void;
  toggleRightPanel: () => void;
  
  setZoomFactor: (factor: number) => void;
  setReducedMotion: (reduced: boolean) => void;
  setHighContrast: (highContrast: boolean) => void;
  setFontScale: (scale: number) => void;
}

export const useLayoutStore = create<ILayoutStore>((set) => ({
  sidebarWidth: 280,
  sidebarCollapsed: false,
  activeSidebarTab: 'explorer',
  
  bottomPanelHeight: 250,
  bottomPanelCollapsed: false,
  activeBottomPanelTab: 'terminal',
  
  rightPanelWidth: 320,
  rightPanelCollapsed: false,
  activeRightPanelTab: 'chat',
  
  zoomFactor: 1.0,
  reducedMotion: false,
  highContrast: false,
  fontScale: 1.0,
  
  setSidebarWidth: (sidebarWidth) => set({ sidebarWidth: Math.max(160, Math.min(800, sidebarWidth)) }),
  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  setActiveSidebarTab: (activeSidebarTab) => set((state) => ({
    activeSidebarTab,
    sidebarCollapsed: state.activeSidebarTab === activeSidebarTab && !state.sidebarCollapsed ? true : false
  })),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  
  setBottomPanelHeight: (bottomPanelHeight) => set({ bottomPanelHeight: Math.max(100, Math.min(600, bottomPanelHeight)) }),
  setBottomPanelCollapsed: (bottomPanelCollapsed) => set({ bottomPanelCollapsed }),
  setActiveBottomPanelTab: (activeBottomPanelTab) => set({ activeBottomPanelTab, bottomPanelCollapsed: false }),
  toggleBottomPanel: () => set((state) => ({ bottomPanelCollapsed: !state.bottomPanelCollapsed })),
  
  setRightPanelWidth: (rightPanelWidth) => set({ rightPanelWidth: Math.max(200, Math.min(600, rightPanelWidth)) }),
  setRightPanelCollapsed: (rightPanelCollapsed) => set({ rightPanelCollapsed }),
  setActiveRightPanelTab: (activeRightPanelTab) => set((state) => ({
    activeRightPanelTab,
    rightPanelCollapsed: state.activeRightPanelTab === activeRightPanelTab && !state.rightPanelCollapsed ? true : false
  })),
  toggleRightPanel: () => set((state) => ({ rightPanelCollapsed: !state.rightPanelCollapsed })),
  
  setZoomFactor: (zoomFactor) => set({ zoomFactor: Math.max(0.5, Math.min(2.5, zoomFactor)) }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setHighContrast: (highContrast) => set({ highContrast }),
  setFontScale: (fontScale) => set({ fontScale: Math.max(0.75, Math.min(1.5, fontScale)) }),
}));
