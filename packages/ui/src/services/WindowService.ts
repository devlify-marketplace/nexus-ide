export class WindowService {
  public static minimize(): void {
    if (typeof window !== 'undefined' && (window as any).nexus?.window?.minimize) {
      (window as any).nexus.window.minimize();
    } else {
      console.log('WindowService: minimize (stub)');
    }
  }

  public static maximize(): void {
    if (typeof window !== 'undefined' && (window as any).nexus?.window?.maximize) {
      (window as any).nexus.window.maximize();
    } else {
      console.log('WindowService: maximize (stub)');
    }
  }

  public static close(): void {
    if (typeof window !== 'undefined' && (window as any).nexus?.window?.close) {
      (window as any).nexus.window.close();
    } else {
      console.log('WindowService: close (stub)');
    }
  }

  public static toggleFullScreen(): void {
    if (typeof window !== 'undefined' && (window as any).nexus?.window?.toggleFullScreen) {
      (window as any).nexus.window.toggleFullScreen();
    } else {
      console.log('WindowService: toggleFullScreen (stub)');
    }
  }
}
