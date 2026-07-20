/**
 * @nexus/editor — EditorContainer Component
 */

import * as React from 'react';
import * as monaco from 'monaco-editor';
import { useEditorStore } from '../core';
import { MonacoAdapterService } from '../services/monaco-adapter';
import { IEditorTab } from '../models';

export interface EditorContainerProps {
  groupId: string;
  activeTab: IEditorTab;
  monacoAdapter: MonacoAdapterService;
}

export const EditorContainer: React.FC<EditorContainerProps> = ({
  groupId,
  activeTab,
  monacoAdapter,
}) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const editorRef = React.useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  
  const updateContent = useEditorStore((state) => state.updateContent);
  const settings = useEditorStore((state) => state.settings);

  // Initialize and switch model
  React.useEffect(() => {
    if (!containerRef.current) return;

    // Retrieve or create the Monaco Text Model
    const model = monacoAdapter.getOrCreateModel(
      activeTab.uri,
      activeTab.model.content,
      activeTab.model.languageId
    );

    // If editor doesn't exist for this group, create it
    let editor = monacoAdapter.getEditor(groupId);
    if (!editor) {
      editor = monacoAdapter.createEditor(
        containerRef.current,
        groupId,
        settings,
        activeTab.uri
      );
    } else {
      // Switch editor model
      monacoAdapter.switchModel(groupId, activeTab.uri, settings);
    }

    editorRef.current = editor;

    // Apply setting options dynamically
    monacoAdapter.applySettings(settings);

    // Bind onChange listener (avoiding double triggers using version matching)
    const contentSubscription = model.onDidChangeContent(() => {
      const currentVal = model.getValue();
      if (currentVal !== activeTab.model.content) {
        updateContent(activeTab.uri, currentVal);
      }
    });

    return () => {
      contentSubscription.dispose();
    };
  }, [groupId, activeTab.uri, monacoAdapter, updateContent]);

  // Sync settings when they change in store
  React.useEffect(() => {
    if (editorRef.current) {
      monacoAdapter.applySettings(settings);
    }
  }, [settings, monacoAdapter]);

  // Handle auto-save mechanism
  React.useEffect(() => {
    if (settings.autoSave === 'off' || !editorRef.current) return undefined;

    const model = editorRef.current.getModel();
    if (!model) return undefined;

    let cleanup: (() => void) | undefined = undefined;

    if (settings.autoSave === 'afterDelay') {
      let autoSaveTimer: any = null;
      const contentSubscription = model.onDidChangeContent(() => {
        if (autoSaveTimer) clearTimeout(autoSaveTimer);
        autoSaveTimer = setTimeout(() => {
          useEditorStore.getState().markSaved(activeTab.uri);
          console.log(`[Editor] Autosaved ${activeTab.uri} after delay.`);
        }, settings.autoSaveDelay);
      });

      cleanup = () => {
        if (autoSaveTimer) clearTimeout(autoSaveTimer);
        contentSubscription.dispose();
      };
    } else if (settings.autoSave === 'onFocusChange') {
      const blurSubscription = editorRef.current.onDidBlurEditorWidget(() => {
        useEditorStore.getState().markSaved(activeTab.uri);
        console.log(`[Editor] Autosaved ${activeTab.uri} on focus change.`);
      });

      cleanup = () => {
        blurSubscription.dispose();
      };
    }

    return cleanup;
  }, [settings.autoSave, settings.autoSaveDelay, activeTab.uri]);

  return (
    <div 
      className="nexus-monaco-editor-wrapper" 
      style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}
    >
      <div 
        ref={containerRef} 
        id={`monaco-editor-${groupId}`}
        className="nexus-monaco-editor-instance"
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
};
