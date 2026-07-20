/**
 * @nexus/editor — Tabs Subsystem
 */

import { useEditorStore } from '../core';
import { IEditorTab } from '../models';

export class TabController {
  constructor() {}

  /** Retrieves all open tabs */
  public getTabs(): IEditorTab[] {
    return Object.values(useEditorStore.getState().tabs);
  }

  /** Gets the active tab for a specific group */
  public getActiveTab(groupId: string): IEditorTab | null {
    const state = useEditorStore.getState();
    const group = state.groups[groupId];
    if (!group || !group.activeTabId) return null;
    return state.tabs[group.activeTabId] || null;
  }

  /** Triggers file opening in the store */
  public open(uri: string, content?: string, pinned?: boolean, groupId?: string): IEditorTab {
    return useEditorStore.getState().openFile(uri, content, pinned, groupId);
  }

  /** Triggers tab closing in the store */
  public close(tabId: string, groupId: string): void {
    useEditorStore.getState().closeTab(tabId, groupId);
  }

  /** Triggers tab activation in the store */
  public activate(tabId: string, groupId: string): void {
    useEditorStore.getState().activateTab(tabId, groupId);
  }

  /** Pins a preview tab */
  public pin(tabId: string): void {
    useEditorStore.getState().pinTab(tabId);
  }

  /** Reorders tab position */
  public reorder(groupId: string, fromIndex: number, toIndex: number): void {
    useEditorStore.getState().reorderTab(groupId, fromIndex, toIndex);
  }

  /** Restores the last closed tab */
  public restore(groupId?: string): void {
    useEditorStore.getState().restoreLastClosedTab(groupId);
  }

  /** Closes other tabs in the group */
  public closeOthers(tabId: string, groupId: string): void {
    useEditorStore.getState().closeOthers(tabId, groupId);
  }

  /** Closes all tabs to the right of the given tab */
  public closeToRight(tabId: string, groupId: string): void {
    useEditorStore.getState().closeToRight(tabId, groupId);
  }
}
