import { LayoutService } from './LayoutService';
import { WindowService } from './WindowService';
import { NotificationService } from './NotificationService';

export class ShortcutService {
  private static handleKeyDown = (e: KeyboardEvent): void => {
    const isCmdOrCtrl = e.metaKey || e.ctrlKey;
    
    // Command Palette / Global Search: CmdOrCtrl+P
    if (isCmdOrCtrl && e.key.toLowerCase() === 'p') {
      e.preventDefault();
      NotificationService.info('Global Search', 'Command Palette shortcut triggered (Cmd/Ctrl + P)');
    }
    
    // Preferences: CmdOrCtrl+,
    if (isCmdOrCtrl && e.key === ',') {
      e.preventDefault();
      LayoutService.setSidebarTab('settings');
      NotificationService.info('Preferences', 'Opened Settings sidebar panel');
    }
    
    // Toggle Sidebar: CmdOrCtrl+B
    if (isCmdOrCtrl && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      LayoutService.toggleSidebar();
    }
    
    // Toggle Bottom Panel: CmdOrCtrl+J (using J as typical for panel, but also supporting fallback)
    if (isCmdOrCtrl && e.key.toLowerCase() === 'j') {
      e.preventDefault();
      LayoutService.toggleBottomPanel();
    }
    
    // Zoom In: CmdOrCtrl++ or CmdOrCtrl+=
    if (isCmdOrCtrl && (e.key === '=' || e.key === '+')) {
      e.preventDefault();
      LayoutService.zoomIn();
    }
    
    // Zoom Out: CmdOrCtrl+-
    if (isCmdOrCtrl && e.key === '-') {
      e.preventDefault();
      LayoutService.zoomOut();
    }
    
    // Reset Zoom: CmdOrCtrl+0
    if (isCmdOrCtrl && e.key === '0') {
      e.preventDefault();
      LayoutService.resetZoom();
    }
    
    // Fullscreen: F11
    if (e.key === 'F11') {
      e.preventDefault();
      WindowService.toggleFullScreen();
    }
  };

  public static init(): void {
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this.handleKeyDown);
    }
  }

  public static destroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this.handleKeyDown);
    }
  }
}
