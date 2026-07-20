/**
 * @nexus/editor — Core State Store
 */

import { create } from 'zustand';
import { 
  IEditorTab, 
  IEditorGroup, 
  IEditorSettings, 
  EditorLayoutKind, 
  IEditorModel 
} from '../models';
import { detectLanguage, generateTabId, generateGroupId } from '../utils';

export interface IEditorState {
  tabs: Record<string, IEditorTab>;                  // All tabs in the system by ID
  groups: Record<string, IEditorGroup>;              // All groups by ID
  groupOrder: string[];                              // Order of editor groups
  activeGroupId: string | null;                      // Active editor group ID
  closedTabsHistory: Omit<IEditorTab, 'model'>[];    // History of closed tabs (metadata) for restoration
  settings: IEditorSettings;
  layout: EditorLayoutKind;

  // Tabs Actions
  openFile: (uri: string, content?: string, pinned?: boolean, groupId?: string | null) => IEditorTab;
  closeTab: (tabId: string, groupId: string) => void;
  activateTab: (tabId: string, groupId: string) => void;
  pinTab: (tabId: string) => void;
  reorderTab: (groupId: string, fromIndex: number, toIndex: number) => void;
  restoreLastClosedTab: (groupId?: string | null) => void;
  closeOthers: (tabId: string, groupId: string) => void;
  closeToRight: (tabId: string, groupId: string) => void;
  moveTabBetweenGroups: (tabId: string, sourceGroupId: string, targetGroupId: string, targetIndex?: number) => void;

  // Model Content Actions
  updateContent: (uri: string, content: string) => void;
  markSaved: (uri: string) => void;
  
  // Group/Layout Actions
  setActiveGroup: (groupId: string) => void;
  splitGroup: (direction: 'horizontal' | 'vertical') => void;
  mergeGroup: (groupId: string) => void;

  // Settings
  updateSettings: (settings: Partial<IEditorSettings>) => void;
}

export const DEFAULT_SETTINGS: IEditorSettings = {
  autoSave: 'off',
  autoSaveDelay: 1000,
  wordWrap: 'off',
  tabSize: 4,
  insertSpaces: true,
  cursorStyle: 'line',
  cursorBlinking: 'blink',
  smoothScrolling: true,
  minimap: true,
  folding: true,
  lineNumbers: 'on',
  renderWhitespace: 'none',
  fontFamily: 'Consolas, "Courier New", monospace',
  fontSize: 14,
  fontWeight: 'normal',
  lineHeight: 1.5,
  letterSpacing: 0,
  ligatures: false,
  theme: 'vs-dark',
};

// Initial group creation
const initialGroupId = generateGroupId();

export const useEditorStore = create<IEditorState>((set, get) => ({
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

  openFile: (uri, content = '', pinned = false, groupId = null) => {
    const state = get();
    const targetGroupId = groupId || state.activeGroupId || state.groupOrder[0]!;
    const group = state.groups[targetGroupId];
    if (!group) {
      throw new Error(`Editor group ${targetGroupId} does not exist.`);
    }

    // Check if there is already a tab for this URI in any group
    let existingTab: IEditorTab | null = null;
    for (const tab of Object.values(state.tabs)) {
      if (tab.uri === uri) {
        existingTab = tab;
        break;
      }
    }

    if (existingTab) {
      // If the tab exists but is not in this group's tabs, add it
      if (!group.tabIds.includes(existingTab.id)) {
        set((s) => {
          const updatedGroups = { ...s.groups };
          updatedGroups[targetGroupId] = {
            ...updatedGroups[targetGroupId]!,
            tabIds: [...updatedGroups[targetGroupId]!.tabIds, existingTab!.id],
            activeTabId: existingTab!.id,
          };
          return { groups: updatedGroups, activeGroupId: targetGroupId };
        });
      } else {
        // Just activate it in the group
        set((s) => {
          const updatedGroups = { ...s.groups };
          updatedGroups[targetGroupId] = {
            ...updatedGroups[targetGroupId]!,
            activeTabId: existingTab!.id,
          };
          return { groups: updatedGroups, activeGroupId: targetGroupId };
        });
      }
      return existingTab;
    }

    // Create a new tab and model
    const model: IEditorModel = {
      uri,
      content,
      languageId: detectLanguage(uri),
      isDirty: false,
      version: 1,
    };

    const newTab: IEditorTab = {
      id: generateTabId(),
      uri,
      isPinned: pinned,
      isPreview: !pinned,
      model,
    };

    set((s) => {
      const updatedTabs = { ...s.tabs, [newTab.id]: newTab };
      const updatedGroups = { ...s.groups };
      updatedGroups[targetGroupId] = {
        ...updatedGroups[targetGroupId]!,
        tabIds: [...updatedGroups[targetGroupId]!.tabIds, newTab.id],
        activeTabId: newTab.id,
      };
      return { 
        tabs: updatedTabs, 
        groups: updatedGroups, 
        activeGroupId: targetGroupId 
      };
    });

    return newTab;
  },

  closeTab: (tabId, groupId) => {
    set((s) => {
      const group = s.groups[groupId];
      if (!group) return {};

      const tabIds = group.tabIds.filter((id) => id !== tabId);
      let activeTabId = group.activeTabId;

      if (activeTabId === tabId) {
        const index = group.tabIds.indexOf(tabId);
        if (tabIds.length > 0) {
          activeTabId = tabIds[Math.max(0, index - 1)] || null;
        } else {
          activeTabId = null;
        }
      }

      // Record to closed tabs history (excluding model to save memory)
      const tab = s.tabs[tabId];
      const historyEntry = tab 
        ? { id: tab.id, uri: tab.uri, isPinned: tab.isPinned, isPreview: tab.isPreview } 
        : null;
      
      const newHistory = historyEntry 
        ? [historyEntry, ...s.closedTabsHistory].slice(0, 50) 
        : s.closedTabsHistory;

      const updatedGroups = {
        ...s.groups,
        [groupId]: {
          ...group,
          tabIds,
          activeTabId,
        },
      };

      // Check if this tab is open in any other groups. If not, delete it from tabs store.
      const isOpenElsewhere = Object.entries(updatedGroups).some(
        ([gId, g]) => gId !== groupId && g.tabIds.includes(tabId)
      );

      const updatedTabs = { ...s.tabs };
      if (!isOpenElsewhere && updatedTabs[tabId]) {
        delete updatedTabs[tabId];
      }

      return {
        groups: updatedGroups,
        tabs: updatedTabs,
        closedTabsHistory: newHistory,
      };
    });
  },

  activateTab: (tabId, groupId) => {
    set((s) => {
      const group = s.groups[groupId];
      if (!group || !group.tabIds.includes(tabId)) return {};

      return {
        groups: {
          ...s.groups,
          [groupId]: {
            ...group,
            activeTabId: tabId,
          },
        },
        activeGroupId: groupId,
      };
    });
  },

  pinTab: (tabId) => {
    set((s) => {
      const tab = s.tabs[tabId];
      if (!tab) return {};
      return {
        tabs: {
          ...s.tabs,
          [tabId]: {
            ...tab,
            isPinned: true,
            isPreview: false,
          },
        },
      };
    });
  },

  reorderTab: (groupId, fromIndex, toIndex) => {
    set((s) => {
      const group = s.groups[groupId];
      if (!group) return {};

      const tabIds = [...group.tabIds];
      const [removed] = tabIds.splice(fromIndex, 1);
      if (removed) {
        tabIds.splice(toIndex, 0, removed);
      }

      return {
        groups: {
          ...s.groups,
          [groupId]: {
            ...group,
            tabIds,
          },
        },
      };
    });
  },

  restoreLastClosedTab: (groupId = null) => {
    const s = get();
    if (s.closedTabsHistory.length === 0) return;

    const [lastClosed, ...remainingHistory] = s.closedTabsHistory;
    if (!lastClosed) return;

    const targetGroupId = groupId || s.activeGroupId || s.groupOrder[0]!;
    const tab = s.openFile(lastClosed.uri, '', lastClosed.isPinned, targetGroupId);
    
    set({ closedTabsHistory: remainingHistory });
  },

  closeOthers: (tabId, groupId) => {
    set((s) => {
      const group = s.groups[groupId];
      if (!group || !group.tabIds.includes(tabId)) return {};

      const toClose = group.tabIds.filter((id) => id !== tabId);
      const updatedGroups = {
        ...s.groups,
        [groupId]: {
          ...group,
          tabIds: [tabId],
          activeTabId: tabId,
        },
      };

      const updatedTabs = { ...s.tabs };
      toClose.forEach((id) => {
        const isOpenElsewhere = Object.entries(updatedGroups).some(
          ([gId, g]) => gId !== groupId && g.tabIds.includes(id)
        );
        if (!isOpenElsewhere) {
          delete updatedTabs[id];
        }
      });

      return {
        groups: updatedGroups,
        tabs: updatedTabs,
      };
    });
  },

  closeToRight: (tabId, groupId) => {
    set((s) => {
      const group = s.groups[groupId];
      if (!group || !group.tabIds.includes(tabId)) return {};

      const index = group.tabIds.indexOf(tabId);
      const keep = group.tabIds.slice(0, index + 1);
      const toClose = group.tabIds.slice(index + 1);

      let activeTabId = group.activeTabId;
      if (activeTabId && toClose.includes(activeTabId)) {
        activeTabId = tabId;
      }

      const updatedGroups = {
        ...s.groups,
        [groupId]: {
          ...group,
          tabIds: keep,
          activeTabId,
        },
      };

      const updatedTabs = { ...s.tabs };
      toClose.forEach((id) => {
        const isOpenElsewhere = Object.entries(updatedGroups).some(
          ([gId, g]) => gId !== groupId && g.tabIds.includes(id)
        );
        if (!isOpenElsewhere) {
          delete updatedTabs[id];
        }
      });

      return {
        groups: updatedGroups,
        tabs: updatedTabs,
      };
    });
  },

  moveTabBetweenGroups: (tabId, sourceGroupId, targetGroupId, targetIndex) => {
    set((s) => {
      const sourceGroup = s.groups[sourceGroupId];
      const targetGroup = s.groups[targetGroupId];
      if (!sourceGroup || !targetGroup) return {};

      // Remove from source group
      const sourceTabIds = sourceGroup.tabIds.filter((id) => id !== tabId);
      let sourceActiveTabId = sourceGroup.activeTabId;
      if (sourceActiveTabId === tabId) {
        sourceActiveTabId = sourceTabIds.length > 0 ? sourceTabIds[sourceTabIds.length - 1]! : null;
      }

      // Add to target group
      const targetTabIds = [...targetGroup.tabIds];
      if (targetTabIds.includes(tabId)) {
        // Move within target group if already there
        const index = targetTabIds.indexOf(tabId);
        targetTabIds.splice(index, 1);
      }
      
      if (targetIndex !== undefined) {
        targetTabIds.splice(targetIndex, 0, tabId);
      } else {
        targetTabIds.push(tabId);
      }

      return {
        groups: {
          ...s.groups,
          [sourceGroupId]: {
            ...sourceGroup,
            tabIds: sourceTabIds,
            activeTabId: sourceActiveTabId,
          },
          [targetGroupId]: {
            ...targetGroup,
            tabIds: targetTabIds,
            activeTabId: tabId,
          },
        },
        activeGroupId: targetGroupId,
      };
    });
  },

  updateContent: (uri, content) => {
    set((s) => {
      // Find the tab that uses this URI
      const tabEntry = Object.values(s.tabs).find((t) => t.uri === uri);
      if (!tabEntry) return {};

      const updatedTabs = {
        ...s.tabs,
        [tabEntry.id]: {
          ...tabEntry,
          model: {
            ...tabEntry.model,
            content,
            isDirty: true,
            version: tabEntry.model.version + 1,
          },
        },
      };

      return { tabs: updatedTabs };
    });
  },

  markSaved: (uri) => {
    set((s) => {
      const tabEntry = Object.values(s.tabs).find((t) => t.uri === uri);
      if (!tabEntry) return {};

      const updatedTabs = {
        ...s.tabs,
        [tabEntry.id]: {
          ...tabEntry,
          model: {
            ...tabEntry.model,
            isDirty: false,
          },
        },
      };

      return { tabs: updatedTabs };
    });
  },

  setActiveGroup: (groupId) => {
    set((s) => {
      if (!s.groups[groupId]) return {};
      return { activeGroupId: groupId };
    });
  },

  splitGroup: (direction) => {
    const s = get();
    const activeGroup = s.groups[s.activeGroupId || ''];
    if (!activeGroup) return;

    const newGroupId = generateGroupId();
    const newGroup: IEditorGroup = {
      id: newGroupId,
      tabIds: activeGroup.activeTabId ? [activeGroup.activeTabId] : [], // Duplicate active tab to new group
      activeTabId: activeGroup.activeTabId,
    };

    const newOrder = [...s.groupOrder, newGroupId];
    const newGroups = {
      ...s.groups,
      [newGroupId]: newGroup,
    };

    set({
      groups: newGroups,
      groupOrder: newOrder,
      activeGroupId: newGroupId,
      layout: direction === 'horizontal' ? 'split-horizontal' : 'split-vertical',
    });
  },

  mergeGroup: (groupId) => {
    set((s) => {
      if (s.groupOrder.length <= 1) return {};
      const newOrder = s.groupOrder.filter((id) => id !== groupId);
      const newGroups = { ...s.groups };
      const groupToMerge = newGroups[groupId];
      delete newGroups[groupId];

      const activeGroupId = s.activeGroupId === groupId ? newOrder[newOrder.length - 1]! : s.activeGroupId;
      
      // Move any unique tabs to the active group
      if (groupToMerge && activeGroupId) {
        const targetGroup = newGroups[activeGroupId]!;
        const uniqueTabs = groupToMerge.tabIds.filter((id) => !targetGroup.tabIds.includes(id));
        newGroups[activeGroupId] = {
          ...targetGroup,
          tabIds: [...targetGroup.tabIds, ...uniqueTabs],
          activeTabId: targetGroup.activeTabId || uniqueTabs[0] || null,
        };
      }

      return {
        groups: newGroups,
        groupOrder: newOrder,
        activeGroupId,
        layout: newOrder.length <= 1 ? 'single' : s.layout,
      };
    });
  },

  updateSettings: (settings) => {
    set((s) => ({
      settings: {
        ...s.settings,
        ...settings,
      },
    }));
  },
}));
