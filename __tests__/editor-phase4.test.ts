/**
 * @nexus/editor — Phase 4 Editor Engine Tests
 */

import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';

// ─── Monaco Mocking ──────────────────────────────────────────────────────────

jest.mock('monaco-editor', () => {
  const mockModel = {
    dispose: jest.fn(),
    getValue: jest.fn(() => 'content'),
    setValue: jest.fn(),
    getLineMaxColumn: jest.fn(() => 10),
    getWordAtPosition: jest.fn(() => ({ startColumn: 1, endColumn: 5 })),
    findMatches: jest.fn(() => []),
    onDidChangeContent: jest.fn(() => ({ dispose: jest.fn() })),
    updateOptions: jest.fn(),
  };

  const mockEditor = {
    dispose: jest.fn(),
    setModel: jest.fn(),
    updateOptions: jest.fn(),
    getModel: jest.fn(() => mockModel),
    onDidChangeModelContent: jest.fn(() => ({ dispose: jest.fn() })),
    onDidBlurEditorWidget: jest.fn(() => ({ dispose: jest.fn() })),
    trigger: jest.fn(),
    getAction: jest.fn(() => ({ run: jest.fn() })),
    getPosition: jest.fn(() => ({ lineNumber: 1, column: 1 })),
    setPosition: jest.fn(),
    revealPositionInCenterIfOutsideViewport: jest.fn(),
    revealLineInCenter: jest.fn(),
    focus: jest.fn(),
    getSelections: jest.fn(() => []),
    setSelections: jest.fn(),
    setSelection: jest.fn(),
    executeEdits: jest.fn(),
    onDidScrollChange: jest.fn(() => ({ dispose: jest.fn() })),
  };

  return {
    Uri: {
      parse: jest.fn((uri) => ({ toString: () => uri })),
    },
    Selection: class {
      constructor(
        public startLine: number, 
        public startColumn: number, 
        public endLine: number, 
        public endColumn: number
      ) {}
    },
    editor: {
      create: jest.fn(() => mockEditor),
      createModel: jest.fn(() => mockModel),
      getModel: jest.fn(() => null),
      setModelLanguage: jest.fn(),
      defineTheme: jest.fn(),
      setTheme: jest.fn(),
      ScrollType: { Smooth: 1 },
    },
  };
});

import { useEditorStore, DEFAULT_SETTINGS } from '../packages/editor/src/core';
import { MonacoAdapterService } from '../packages/editor/src/services/monaco-adapter';
import { SettingsPersistenceService } from '../packages/editor/src/services/settings-persistence';
import { ShortcutService } from '../packages/editor/src/services/shortcut-service';
import { CursorController } from '../packages/editor/src/cursor';
import { SelectionController } from '../packages/editor/src/selection';
import { SearchController } from '../packages/editor/src/search';
import { NavigationController } from '../packages/editor/src/navigation';
import { HistoryController } from '../packages/editor/src/history';
import { CommandController } from '../packages/editor/src/commands';
import { FormattingController } from '../packages/editor/src/formatting';
import { MinimapController } from '../packages/editor/src/minimap';
import { TabController } from '../packages/editor/src/tabs';
import * as monaco from 'monaco-editor';

// ─── Test Suite ──────────────────────────────────────────────────────────────

describe('Phase 4 — Professional Code Editor Engine', () => {
  
  beforeEach(() => {
    // Reset Zustand store state before each test
    const store = useEditorStore.getState();
    useEditorStore.setState({
      tabs: {},
      groups: {
        'initial-group': {
          id: 'initial-group',
          tabIds: [],
          activeTabId: null,
        },
      },
      groupOrder: ['initial-group'],
      activeGroupId: 'initial-group',
      closedTabsHistory: [],
      settings: { ...DEFAULT_SETTINGS },
      layout: 'single',
    });
    jest.clearAllMocks();
  });

  // 1. OPENING FILES & MULTIPLE TABS
  describe('Tab Management', () => {
    it('opens a file, creates a model, and activates the tab', () => {
      const store = useEditorStore.getState();
      const tab = store.openFile('file:///test/file.ts', 'const a = 1;', true);

      expect(tab.uri).toBe('file:///test/file.ts');
      expect(tab.model.content).toBe('const a = 1;');
      expect(tab.isPinned).toBe(true);
      expect(tab.isPreview).toBe(false);

      const activeGroup = useEditorStore.getState().groups['initial-group']!;
      expect(activeGroup.activeTabId).toBe(tab.id);
      expect(activeGroup.tabIds).toContain(tab.id);
    });

    it('returns the existing tab if file is already open', () => {
      const store = useEditorStore.getState();
      const tab1 = store.openFile('file:///test/file.ts', 'content');
      const tab2 = store.openFile('file:///test/file.ts', 'other');

      expect(tab1.id).toBe(tab2.id);
      expect(Object.keys(useEditorStore.getState().tabs)).toHaveLength(1);
    });

    it('closes a tab and updates active tab state', () => {
      const store = useEditorStore.getState();
      const tab1 = store.openFile('file:///test/1.ts');
      const tab2 = store.openFile('file:///test/2.ts'); // Active tab becomes tab2

      store.closeTab(tab2.id, 'initial-group');

      const group = useEditorStore.getState().groups['initial-group']!;
      expect(group.tabIds).not.toContain(tab2.id);
      expect(group.activeTabId).toBe(tab1.id);
      expect(useEditorStore.getState().closedTabsHistory).toHaveLength(1);
      expect(useEditorStore.getState().closedTabsHistory[0]!.uri).toBe('file:///test/2.ts');
    });

    it('restores the last closed tab', () => {
      const store = useEditorStore.getState();
      const tab = store.openFile('file:///test/restore.ts');
      store.closeTab(tab.id, 'initial-group');
      
      expect(useEditorStore.getState().closedTabsHistory).toHaveLength(1);
      
      store.restoreLastClosedTab();
      
      const group = useEditorStore.getState().groups['initial-group']!;
      expect(group.tabIds).toHaveLength(1);
      expect(useEditorStore.getState().closedTabsHistory).toHaveLength(0);
    });

    it('closes other tabs', () => {
      const store = useEditorStore.getState();
      const tab1 = store.openFile('file:///test/1.ts');
      const tab2 = store.openFile('file:///test/2.ts');
      const tab3 = store.openFile('file:///test/3.ts');

      store.closeOthers(tab2.id, 'initial-group');

      const group = useEditorStore.getState().groups['initial-group']!;
      expect(group.tabIds).toEqual([tab2.id]);
      expect(group.activeTabId).toBe(tab2.id);
    });

    it('closes tabs to the right', () => {
      const store = useEditorStore.getState();
      const tab1 = store.openFile('file:///test/1.ts');
      const tab2 = store.openFile('file:///test/2.ts');
      const tab3 = store.openFile('file:///test/3.ts');

      // Order is [tab1.id, tab2.id, tab3.id]
      store.closeToRight(tab1.id, 'initial-group');

      const group = useEditorStore.getState().groups['initial-group']!;
      expect(group.tabIds).toEqual([tab1.id]);
    });
  });

  // 2. SPLIT EDITOR GROUPS
  describe('Split Editor', () => {
    it('splits the active group and duplicates the active tab', () => {
      const store = useEditorStore.getState();
      const tab = store.openFile('file:///test/split.ts');

      store.splitGroup('vertical');

      const state = useEditorStore.getState();
      expect(state.groupOrder).toHaveLength(2);
      expect(state.layout).toBe('split-vertical');

      const newGroupId = state.groupOrder[1]!;
      const newGroup = state.groups[newGroupId]!;
      expect(newGroup.tabIds).toContain(tab.id);
      expect(newGroup.activeTabId).toBe(tab.id);
    });

    it('moves a tab between groups', () => {
      const store = useEditorStore.getState();
      const tab1 = store.openFile('file:///test/1.ts');
      const tab2 = store.openFile('file:///test/2.ts');

      store.splitGroup('horizontal');
      const state = useEditorStore.getState();
      const group1 = state.groupOrder[0]!;
      const group2 = state.groupOrder[1]!;

      // Move tab1 from group1 to group2
      store.moveTabBetweenGroups(tab1.id, group1, group2);

      const finalState = useEditorStore.getState();
      expect(finalState.groups[group1]!.tabIds).not.toContain(tab1.id);
      expect(finalState.groups[group2]!.tabIds).toContain(tab1.id);
    });

    it('merges a group and pulls unique tabs to the active group', () => {
      const store = useEditorStore.getState();
      const tab1 = store.openFile('file:///test/1.ts');
      store.splitGroup('vertical');
      
      const state = useEditorStore.getState();
      const group1 = state.groupOrder[0]!;
      const group2 = state.groupOrder[1]!;
      
      // Open a new file in group 2
      const tab2 = store.openFile('file:///test/2.ts', 'content', false, group2);

      // Merge group 2 back into group 1
      store.mergeGroup(group2);

      const finalState = useEditorStore.getState();
      expect(finalState.groupOrder).toHaveLength(1);
      expect(finalState.groups[group1]!.tabIds).toContain(tab2.id);
    });
  });

  // 3. CURSOR CONTROLLER
  describe('Cursor Subsystem', () => {
    let controller: CursorController;
    let mockEditorInstance: any;

    beforeEach(() => {
      controller = new CursorController();
      mockEditorInstance = monaco.editor.create(null as any);
    });

    it('tracks position history', () => {
      controller.trackPosition('file:///1.ts', { line: 10, column: 5 });
      controller.trackPosition('file:///1.ts', { line: 12, column: 8 });

      const history = controller.getHistory('file:///1.ts');
      expect(history).toHaveLength(2);
      expect(history[1]!.position.line).toBe(12);
    });

    it('adds cursor at position', () => {
      controller.addCursor(mockEditorInstance, 5, 10);
      expect(mockEditorInstance.setSelections).toHaveBeenCalled();
    });

    it('moves cursor and focuses', () => {
      controller.moveCursor(mockEditorInstance, 15, 20);
      expect(mockEditorInstance.setPosition).toHaveBeenCalledWith({ lineNumber: 15, column: 20 });
      expect(mockEditorInstance.focus).toHaveBeenCalled();
    });
  });

  // 4. SELECTION ENGINE
  describe('Selection Subsystem', () => {
    let controller: SelectionController;
    let mockEditorInstance: any;

    beforeEach(() => {
      controller = new SelectionController();
      mockEditorInstance = monaco.editor.create(null as any);
    });

    it('triggers smart expand and shrink select actions', () => {
      controller.expandSelection(mockEditorInstance);
      controller.shrinkSelection(mockEditorInstance);
      expect(mockEditorInstance.getAction).toHaveBeenCalledWith('editor.action.smartSelect.expand');
      expect(mockEditorInstance.getAction).toHaveBeenCalledWith('editor.action.smartSelect.shrink');
    });

    it('selects word under cursor', () => {
      controller.selectWordUnderCursor(mockEditorInstance);
      expect(mockEditorInstance.setSelection).toHaveBeenCalled();
    });
  });

  // 5. SEARCH & REPLACE
  describe('Search Subsystem', () => {
    let controller: SearchController;
    let mockEditorInstance: any;

    beforeEach(() => {
      controller = new SearchController();
      mockEditorInstance = monaco.editor.create(null as any);
    });

    it('findMatches delegates to monaco model findMatches', () => {
      controller.findMatches(mockEditorInstance, 'query');
      const model = mockEditorInstance.getModel();
      expect(model.findMatches).toHaveBeenCalled();
    });

    it('replaceMatch calls executeEdits on editor', () => {
      const range = { startLineNumber: 1, startColumn: 1, endLineNumber: 1, endColumn: 5 };
      controller.replaceMatch(mockEditorInstance, range, 'replacement');
      expect(mockEditorInstance.executeEdits).toHaveBeenCalled();
    });
  });

  // 6. KEYBOARD SHORTCUTS
  describe('Shortcut Service', () => {
    let service: ShortcutService;

    beforeEach(() => {
      service = new ShortcutService();
    });

    it('registers shortcuts and triggers callbacks', () => {
      let triggered = false;
      service.register({
        id: 'save',
        keybinding: 'ctrl+s',
        description: 'Save File',
        callback: () => { triggered = true; },
      });

      const mockEvent = {
        ctrlKey: true,
        metaKey: false,
        altKey: false,
        shiftKey: false,
        key: 's',
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
      } as any;

      service.trigger('ctrl+s', mockEvent);
      expect(triggered).toBe(true);
    });
  });

  // 7. SETTINGS PERSISTENCE
  describe('Settings Persistence', () => {
    let tempFilePath: string;
    let service: SettingsPersistenceService;

    beforeAll(() => {
      const tempDir = os.tmpdir();
      tempFilePath = path.join(tempDir, `nexus-editor-settings-${Date.now()}.json`);
    });

    beforeEach(() => {
      service = new SettingsPersistenceService(tempFilePath);
    });

    afterEach(() => {
      service.clean();
    });

    it('loads defaults if settings file does not exist', () => {
      if (fs.existsSync(tempFilePath)) fs.unlinkSync(tempFilePath);
      const settings = service.load();
      expect(settings.fontSize).toBe(14);
    });

    it('saves settings to disk and loads them back', () => {
      const customSettings = { ...DEFAULT_SETTINGS, fontSize: 18, tabSize: 2 };
      service.save(customSettings);

      const loaded = service.load();
      expect(loaded.fontSize).toBe(18);
      expect(loaded.tabSize).toBe(2);
    });
  });

  // 8. ADAPTER THEMES & OPTIMIZATIONS
  describe('Monaco Adapter & Performance', () => {
    let adapter: MonacoAdapterService;

    beforeEach(() => {
      adapter = new MonacoAdapterService();
    });

    it('registers and switches themes', () => {
      adapter.registerTheme('test-theme', { base: 'vs-dark', inherit: true, rules: [], colors: {} });
      adapter.setTheme('test-theme');
      expect(monaco.editor.defineTheme).toHaveBeenCalledWith('test-theme', expect.anything());
      expect(monaco.editor.setTheme).toHaveBeenCalledWith('test-theme');
    });

    it('applies performance settings for large files', () => {
      const regularOptions = adapter.translateSettings(DEFAULT_SETTINGS, false);
      const largeOptions = adapter.translateSettings(DEFAULT_SETTINGS, true);

      expect(regularOptions.minimap?.enabled).toBe(true);
      expect(largeOptions.minimap?.enabled).toBe(false);
      expect(largeOptions.folding).toBe(false);
      expect(largeOptions.quickSuggestions).toBe(false);
    });
  });
});
