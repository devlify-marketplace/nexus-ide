/**
 * @nexus/editor — React Hooks
 */

import { useEditorStore } from '../core';
import { IEditorTab, IEditorGroup, IEditorSettings } from '../models';

/** Hook to access the full editor state and actions */
export function useEditor() {
  return useEditorStore();
}

/** Hook to access settings specifically */
export function useEditorSettings(): [IEditorSettings, (settings: Partial<IEditorSettings>) => void] {
  const settings = useEditorStore((state) => state.settings);
  const updateSettings = useEditorStore((state) => state.updateSettings);
  return [settings, updateSettings];
}

/** Hook to access the active group and active tab */
export function useActiveEditor(): {
  activeGroupId: string | null;
  activeGroup: IEditorGroup | null;
  activeTab: IEditorTab | null;
} {
  const activeGroupId = useEditorStore((state) => state.activeGroupId);
  const activeGroup = useEditorStore((state) => (activeGroupId ? state.groups[activeGroupId] || null : null));
  const activeTabId = activeGroup?.activeTabId;
  const activeTab = useEditorStore((state) => (activeTabId ? state.tabs[activeTabId] || null : null));

  return {
    activeGroupId,
    activeGroup,
    activeTab,
  };
}

/** Hook to access tabs in a specific editor group */
export function useTabs(groupId: string): {
  tabs: IEditorTab[];
  activeTabId: string | null;
} {
  const group = useEditorStore((state) => state.groups[groupId]);
  const allTabs = useEditorStore((state) => state.tabs);

  if (!group) {
    return { tabs: [], activeTabId: null };
  }

  const groupTabs = group.tabIds
    .map((id) => allTabs[id])
    .filter((tab): tab is IEditorTab => !!tab);

  return {
    tabs: groupTabs,
    activeTabId: group.activeTabId,
  };
}
