import { useThemeStore, IThemeInfo } from '../store/useThemeStore';

export class ThemeService {
  public static async init(): Promise<void> {
    const nexus = (window as any).nexus;
    if (nexus?.theme) {
      try {
        const active = await nexus.theme.getActive();
        const list = await nexus.theme.list();
        
        useThemeStore.getState().setThemes(list);
        this.applyTheme(active.id);
      } catch (err) {
        console.error('ThemeService: failed to init theme from Electron', err);
      }
    } else {
      // Fallback in web/standalone mode
      this.applyTheme('nexus-dark');
    }
  }

  public static async setTheme(themeId: string): Promise<void> {
    const nexus = (window as any).nexus;
    if (nexus?.theme) {
      try {
        await nexus.theme.set(themeId);
        this.applyTheme(themeId);
      } catch (err) {
        console.error('ThemeService: failed to set theme via Electron', err);
      }
    } else {
      this.applyTheme(themeId);
    }
  }

  private static applyTheme(themeId: string): void {
    useThemeStore.getState().setActiveThemeId(themeId);
    
    // Inject HTML body theme class
    const doc = document.documentElement;
    doc.className = ''; // Reset classes
    doc.classList.add(themeId === 'nexus-light' ? 'light' : 'dark');
    doc.classList.add(`theme-${themeId}`);
    
    // Set custom CSS properties matching standard variables
    if (themeId === 'nexus-light') {
      doc.style.setProperty('--nexus-background-app', '#ffffff');
      doc.style.setProperty('--nexus-background-sidebar', '#f3f4f6');
      doc.style.setProperty('--nexus-background-active', '#e5e7eb');
      doc.style.setProperty('--nexus-background-terminal', '#111827');
      doc.style.setProperty('--nexus-border-color', '#e5e7eb');
      doc.style.setProperty('--nexus-foreground-normal', '#374151');
      doc.style.setProperty('--nexus-foreground-bright', '#111827');
      doc.style.setProperty('--nexus-foreground-muted', '#6b7280');
      doc.style.setProperty('--nexus-accent', '#3b82f6');
    } else {
      doc.style.setProperty('--nexus-background-app', '#0d1117');
      doc.style.setProperty('--nexus-background-sidebar', '#161b22');
      doc.style.setProperty('--nexus-background-active', '#21262d');
      doc.style.setProperty('--nexus-background-terminal', '#010409');
      doc.style.setProperty('--nexus-border-color', '#30363d');
      doc.style.setProperty('--nexus-foreground-normal', '#c9d1d9');
      doc.style.setProperty('--nexus-foreground-bright', '#f0f6fc');
      doc.style.setProperty('--nexus-foreground-muted', '#8b949e');
      doc.style.setProperty('--nexus-accent', '#58a6ff');
    }
  }
}
