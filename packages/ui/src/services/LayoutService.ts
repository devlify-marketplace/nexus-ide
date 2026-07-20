import { useLayoutStore } from '../store/useLayoutStore';

export class LayoutService {
  public static toggleSidebar(): void {
    useLayoutStore.getState().toggleSidebar();
  }

  public static toggleBottomPanel(): void {
    useLayoutStore.getState().toggleBottomPanel();
  }

  public static toggleRightPanel(): void {
    useLayoutStore.getState().toggleRightPanel();
  }

  public static setSidebarTab(tab: string): void {
    useLayoutStore.getState().setActiveSidebarTab(tab);
  }

  public static setBottomPanelTab(tab: string): void {
    useLayoutStore.getState().setActiveBottomPanelTab(tab);
  }

  public static zoomIn(): void {
    const store = useLayoutStore.getState();
    store.setZoomFactor(store.zoomFactor + 0.1);
  }

  public static zoomOut(): void {
    const store = useLayoutStore.getState();
    store.setZoomFactor(store.zoomFactor - 0.1);
  }

  public static resetZoom(): void {
    useLayoutStore.getState().setZoomFactor(1.0);
  }

  public static setFontScale(scale: number): void {
    useLayoutStore.getState().setFontScale(scale);
  }

  public static setReducedMotion(reduced: boolean): void {
    useLayoutStore.getState().setReducedMotion(reduced);
  }

  public static setHighContrast(hc: boolean): void {
    useLayoutStore.getState().setHighContrast(hc);
  }
}
