/**
 * @nexus/editor — Editor Service Tests
 */

import { EditorService } from '../packages/editor/src/editor-service';

beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => undefined);
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterAll(() => jest.restoreAllMocks());

describe('EditorService', () => {
  let editor: EditorService;

  beforeEach(() => { editor = new EditorService(); });
  afterEach(() => { editor.dispose(); });

  it('starts with no open tabs', () => {
    expect(editor.getTabs()).toHaveLength(0);
    expect(editor.getActiveTab()).toBeUndefined();
  });

  it('openFile() creates a tab and returns it', () => {
    const tab = editor.openFile('file:///home/user/index.ts', '// hello');
    expect(tab.uri).toBe('file:///home/user/index.ts');
    expect(tab.model.content).toBe('// hello');
    expect(tab.model.isDirty).toBe(false);
  });

  it('openFile() detects language from extension', () => {
    const ts  = editor.openFile('file:///src/app.ts');
    const py  = editor.openFile('file:///src/main.py');
    const md  = editor.openFile('file:///README.md');
    const unk = editor.openFile('file:///data.xyz');
    expect(ts.model.languageId).toBe('typescript');
    expect(py.model.languageId).toBe('python');
    expect(md.model.languageId).toBe('markdown');
    expect(unk.model.languageId).toBe('plaintext');
  });

  it('openFile() returns the same tab if already open', () => {
    const uri = 'file:///src/utils.ts';
    const a = editor.openFile(uri);
    const b = editor.openFile(uri);
    expect(a.id).toBe(b.id);
    expect(editor.getTabs()).toHaveLength(1);
  });

  it('openFile() makes the new tab active', () => {
    const tab = editor.openFile('file:///src/a.ts');
    expect(editor.getActiveTab()?.id).toBe(tab.id);
  });

  it('emits tab:opened event on new file', () => {
    let firedUri = '';
    editor.on('tab:opened', (tab) => { firedUri = tab.uri; });
    editor.openFile('file:///new.ts');
    expect(firedUri).toBe('file:///new.ts');
  });

  it('closeTab() removes the tab', () => {
    const tab = editor.openFile('file:///close-me.ts');
    editor.closeTab(tab.id);
    expect(editor.getTabs()).toHaveLength(0);
  });

  it('closeTab() is a no-op for unknown id', () => {
    expect(() => editor.closeTab('nonexistent')).not.toThrow();
  });

  it('closing active tab activates another tab', () => {
    const a = editor.openFile('file:///a.ts');
    const b = editor.openFile('file:///b.ts');
    editor.closeTab(b.id); // b was active
    expect(editor.getActiveTab()?.id).toBe(a.id);
  });

  it('closing last tab leaves no active tab', () => {
    const tab = editor.openFile('file:///only.ts');
    editor.closeTab(tab.id);
    expect(editor.getActiveTab()).toBeUndefined();
  });

  it('updateContent() marks model as dirty and increments version', () => {
    editor.openFile('file:///dirty.ts', 'original');
    editor.updateContent('file:///dirty.ts', 'changed');
    const model = editor.getModel('file:///dirty.ts')!;
    expect(model.isDirty).toBe(true);
    expect(model.version).toBe(2);
    expect(model.content).toBe('changed');
  });

  it('markSaved() clears dirty flag', () => {
    editor.openFile('file:///save.ts');
    editor.updateContent('file:///save.ts', 'new content');
    editor.markSaved('file:///save.ts');
    expect(editor.getModel('file:///save.ts')!.isDirty).toBe(false);
  });

  it('emits content:changed on updateContent()', () => {
    let changed = false;
    editor.on('content:changed', () => { changed = true; });
    editor.openFile('file:///emit.ts');
    editor.updateContent('file:///emit.ts', 'new');
    expect(changed).toBe(true);
  });

  it('getModel() returns undefined for unopened file', () => {
    expect(editor.getModel('file:///nope.ts')).toBeUndefined();
  });

  it('activateTab() switches the active tab', () => {
    const a = editor.openFile('file:///a.ts');
    const b = editor.openFile('file:///b.ts');
    editor.activateTab(a.id);
    expect(editor.getActiveTab()?.id).toBe(a.id);
  });
});
