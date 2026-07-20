/**
 * @nexus/editor — Legacy EditorService Bridge
 *
 * Backed by useEditorStore (Zustand) for state-syncing.
 * Cleanly resets the store on creation and disposal to ensure test isolation.
 */

import { TypedEventEmitter } from '@nexus/shared';
import type { IDisposable } from '@nexus/shared';
import { Logger } from '@nexus/services';
import type { ILogger } from '@nexus/services';
import { useEditorStore, DEFAULT_SETTINGS } from './core';
import { IEditorTab, IEditorModel } from './models';

type EditorEvents = {
  'tab:opened':         IEditorTab;
  'tab:closed':         string; // tab ID
  'tab:activated':      string; // tab ID
  'tab:dirty-changed':  { tabId: string; isDirty: boolean };
  'cursor:moved':       { uri: string; position: { line: number; column: number } };
  'content:changed':    { uri: string; version: number };
};

export class EditorService extends TypedEventEmitter<EditorEvents> implements IDisposable {
  private readonly _log: ILogger;
  private readonly _unsubscribe: () => void;

  constructor() {
    super();
    this._log = Logger.create('EditorService');

    // Reset Zustand store on initialization to clear state pollution in tests
    const initialGroupId = 'initial-group';
    useEditorStore.setState({
      tabs: {},
      groups: {
        [initialGroupId]: {
          id: initialGroupId,
          tabIds: [],
          activeTabId: null,
        },
      },
      groupOrder: [initialGroupId],
      activeGroupId: initialGroupId,
      closedTabsHistory: [],
      settings: { ...DEFAULT_SETTINGS },
      layout: 'single',
    });

    // Subscribe to store changes to emit legacy events
    this._unsubscribe = useEditorStore.subscribe((state, prevState) => {
      // 1. Check for opened tabs
      Object.keys(state.tabs).forEach((id) => {
        if (!prevState.tabs[id]) {
          const tab = state.tabs[id]!;
          this.emit('tab:opened', tab);
        }
      });

      // 2. Check for closed tabs
      Object.keys(prevState.tabs).forEach((id) => {
        if (!state.tabs[id]) {
          this.emit('tab:closed', id);
        }
      });

      // 3. Check for activated tab
      const activeGroup = state.groups[state.activeGroupId || ''];
      const prevActiveGroup = prevState.groups[prevState.activeGroupId || ''];
      if (activeGroup && prevActiveGroup) {
        if (activeGroup.activeTabId !== prevActiveGroup.activeTabId && activeGroup.activeTabId) {
          this.emit('tab:activated', activeGroup.activeTabId);
        }
      }

      // 4. Check for content changes / dirty state
      Object.keys(state.tabs).forEach((id) => {
        const prevTab = prevState.tabs[id];
        const tab = state.tabs[id]!;
        if (prevTab) {
          if (tab.model.version !== prevTab.model.version) {
            this.emit('content:changed', { uri: tab.uri, version: tab.model.version });
          }
          if (tab.model.isDirty !== prevTab.model.isDirty) {
            this.emit('tab:dirty-changed', { tabId: id, isDirty: tab.model.isDirty });
          }
        }
      });
    });
  }

  /** Opens a file in a new tab (or focuses the existing tab). */
  public openFile(uri: string, content = '', pinned = false): IEditorTab {
    return useEditorStore.getState().openFile(uri, content, pinned);
  }

  /** Closes a tab by its ID. */
  public closeTab(tabId: string): void {
    const activeGroupId = useEditorStore.getState().activeGroupId;
    if (activeGroupId) {
      useEditorStore.getState().closeTab(tabId, activeGroupId);
    }
  }

  /** Makes a tab the active editor. */
  public activateTab(tabId: string): void {
    const activeGroupId = useEditorStore.getState().activeGroupId;
    if (activeGroupId) {
      useEditorStore.getState().activateTab(tabId, activeGroupId);
    }
  }

  /** Updates the content of the model for a given URI. */
  public updateContent(uri: string, content: string): void {
    useEditorStore.getState().updateContent(uri, content);
  }

  /** Marks a model as saved (clears dirty flag). */
  public markSaved(uri: string): void {
    useEditorStore.getState().markSaved(uri);
  }

  /** Returns all open tabs. */
  public getTabs(): IEditorTab[] {
    return Object.values(useEditorStore.getState().tabs);
  }

  /** Returns the active tab or undefined. */
  public getActiveTab(): IEditorTab | undefined {
    const state = useEditorStore.getState();
    const group = state.groups[state.activeGroupId || ''];
    if (!group || !group.activeTabId) return undefined;
    return state.tabs[group.activeTabId];
  }

  /** Returns the model for a given URI. */
  public getModel(uri: string): IEditorModel | undefined {
    const state = useEditorStore.getState();
    const tabEntry = Object.values(state.tabs).find((t) => t.uri === uri);
    return tabEntry?.model;
  }

  public dispose(): void {
    this._unsubscribe();
    this.removeAllListeners();

    // Reset Zustand store state on disposal to clear state pollution in tests
    const initialGroupId = 'initial-group';
    useEditorStore.setState({
      tabs: {},
      groups: {
        [initialGroupId]: {
          id: initialGroupId,
          tabIds: [],
          activeTabId: null,
        },
      },
      groupOrder: [initialGroupId],
      activeGroupId: initialGroupId,
      closedTabsHistory: [],
      settings: { ...DEFAULT_SETTINGS },
      layout: 'single',
    });
  }
}
