/**
 * @nexus/editor — Keyboard Shortcut Service
 */

export interface IShortcut {
  id: string;
  keybinding: string; // e.g. "ctrl+s", "ctrl+shift+s", "mod+f" (mod = ctrl on win/linux, cmd on mac)
  description: string;
  callback: (e: KeyboardEvent) => void;
}

export class ShortcutService {
  private _shortcuts: Map<string, IShortcut> = new Map();
  private _keydownHandler: ((e: KeyboardEvent) => void) | null = null;
  private _targetElement: HTMLElement | Window | null = null;

  constructor() {}

  /** Normalize key combination strings for matching */
  private _normalizeKeyCombo(combo: string): string {
    const isMac = typeof window !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);
    return combo
      .toLowerCase()
      .split('+')
      .map((part) => {
        const p = part.trim();
        if (p === 'mod') {
          return isMac ? 'meta' : 'ctrl';
        }
        if (p === 'ctrl' || p === 'control') return 'ctrl';
        if (p === 'cmd' || p === 'meta' || p === 'command') return 'meta';
        if (p === 'alt' || p === 'option') return 'alt';
        if (p === 'shift') return 'shift';
        return p;
      })
      .sort()
      .join('+');
  }

  /** Gets normalized combo representation from a KeyboardEvent */
  private _getComboFromEvent(e: KeyboardEvent): string {
    const parts: string[] = [];
    if (e.ctrlKey) parts.push('ctrl');
    if (e.metaKey) parts.push('meta');
    if (e.altKey) parts.push('alt');
    if (e.shiftKey) parts.push('shift');
    
    const key = e.key.toLowerCase();
    // Exclude modifier keys themselves from being added as the primary key
    if (key !== 'control' && key !== 'meta' && key !== 'alt' && key !== 'shift') {
      parts.push(key);
    }

    return parts.sort().join('+');
  }

  /** Registers a new keyboard shortcut command */
  public register(shortcut: IShortcut): void {
    const normalizedCombo = this._normalizeKeyCombo(shortcut.keybinding);
    this._shortcuts.set(normalizedCombo, shortcut);
  }

  /** Unregisters a keyboard shortcut by its keybinding */
  public unregister(keybinding: string): void {
    const normalizedCombo = this._normalizeKeyCombo(keybinding);
    this._shortcuts.delete(normalizedCombo);
  }

  /** Attaches the shortcut listener to a DOM element or Window */
  public attach(target: HTMLElement | Window = window): void {
    this.detach();
    this._targetElement = target;

    this._keydownHandler = (e: KeyboardEvent) => {
      const combo = this._getComboFromEvent(e);
      const shortcut = this._shortcuts.get(combo);
      if (shortcut) {
        e.preventDefault();
        e.stopPropagation();
        shortcut.callback(e);
      }
    };

    target.addEventListener('keydown', this._keydownHandler as EventListener);
  }

  /** Detaches the keydown event listener */
  public detach(): void {
    if (this._targetElement && this._keydownHandler) {
      this._targetElement.removeEventListener('keydown', this._keydownHandler as EventListener);
    }
    this._targetElement = null;
    this._keydownHandler = null;
  }

  /** Clears all registered shortcuts */
  public clear(): void {
    this._shortcuts.clear();
  }

  /** Triggers a shortcut programmatically (useful for tests) */
  public trigger(keybinding: string, mockEvent: KeyboardEvent): boolean {
    const normalizedCombo = this._normalizeKeyCombo(keybinding);
    const shortcut = this._shortcuts.get(normalizedCombo);
    if (shortcut) {
      shortcut.callback(mockEvent);
      return true;
    }
    return false;
  }
}
