/**
 * @nexus/editor — EditorGroupContainer Component
 */

import * as React from 'react';
import { 
  X, 
  Columns, 
  Rows, 
  Pin, 
  Maximize2, 
  FileCode,
  AlertCircle
} from 'lucide-react';
import { useEditorStore } from '../core';
import { useTabs } from '../hooks';
import { MonacoAdapterService } from '../services/monaco-adapter';
import { EditorContainer } from './EditorContainer';
import { Breadcrumbs } from './Breadcrumbs';

export interface EditorGroupContainerProps {
  groupId: string;
  monacoAdapter: MonacoAdapterService;
}

export const EditorGroupContainer: React.FC<EditorGroupContainerProps> = ({
  groupId,
  monacoAdapter,
}) => {
  const { tabs, activeTabId } = useTabs(groupId);
  const activeTab = tabs.find((t) => t.id === activeTabId) || null;

  const activateTab = useEditorStore((state) => state.activateTab);
  const closeTab = useEditorStore((state) => state.closeTab);
  const pinTab = useEditorStore((state) => state.pinTab);
  const splitGroup = useEditorStore((state) => state.splitGroup);
  const mergeGroup = useEditorStore((state) => state.mergeGroup);
  const groupOrder = useEditorStore((state) => state.groupOrder);
  const activeGroupId = useEditorStore((state) => state.activeGroupId);

  const isActiveGroup = activeGroupId === groupId;

  const handleTabClick = (tabId: string) => {
    activateTab(tabId, groupId);
  };

  const handleTabDoubleClick = (tabId: string) => {
    pinTab(tabId);
  };

  const handleCloseClick = (e: React.MouseEvent, tabId: string) => {
    e.stopPropagation();
    closeTab(tabId, groupId);
  };

  // Empty state rendering
  if (tabs.length === 0) {
    return (
      <div 
        onClick={() => useEditorStore.getState().setActiveGroup(groupId)}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
          height: '100%',
          backgroundColor: '#1e1e24',
          color: '#6272a4',
          border: isActiveGroup ? '1px solid #528bffaa' : '1px solid #21262d',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          userSelect: 'none',
        }}
      >
        <FileCode size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
        <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '8px' }}>No Files Open</div>
        <div style={{ fontSize: '12px', opacity: 0.7 }}>
          Select a file from the sidebar to open.
        </div>
        {groupOrder.length > 1 && (
          <button
            onClick={() => mergeGroup(groupId)}
            style={{
              marginTop: '16px',
              padding: '6px 12px',
              backgroundColor: '#21262d',
              border: '1px solid #30363d',
              borderRadius: '4px',
              color: '#c9d1d9',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            Close Split Group
          </button>
        )}
      </div>
    );
  }

  return (
    <div 
      onClick={() => useEditorStore.getState().setActiveGroup(groupId)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        height: '100%',
        backgroundColor: '#1e1e24',
        border: isActiveGroup ? '1px solid #528bffaa' : '1px solid #21262d',
        overflow: 'hidden',
      }}
    >
      {/* Tab bar header */}
      <div 
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '36px',
          backgroundColor: '#161b22',
          borderBottom: '1px solid #21262d',
          userSelect: 'none',
        }}
      >
        {/* Tabs stack */}
        <div 
          style={{
            display: 'flex',
            alignItems: 'center',
            flex: 1,
            height: '100%',
            overflowX: 'auto',
            scrollbarWidth: 'none',
          }}
        >
          {tabs.map((tab) => {
            const isTabActive = tab.id === activeTabId;
            return (
              <div 
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                onDoubleClick={() => handleTabDoubleClick(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  height: '100%',
                  padding: '0 12px',
                  fontSize: '13px',
                  fontFamily: 'system-ui, -apple-system, sans-serif',
                  color: isTabActive ? '#f0f6fc' : '#8b949e',
                  backgroundColor: isTabActive ? '#1e1e24' : '#161b22',
                  borderRight: '1px solid #21262d',
                  cursor: 'pointer',
                  position: 'relative',
                  fontWeight: tab.isPreview ? 400 : 500,
                  fontStyle: tab.isPreview ? 'italic' : 'normal',
                }}
              >
                <span>{tab.uri.split('/').pop()}</span>

                {/* Status indicator (Dirty / Pinned) */}
                {tab.model.isDirty ? (
                  <span 
                    style={{ 
                      width: '6px', 
                      height: '6px', 
                      borderRadius: '50%', 
                      backgroundColor: '#f0883e',
                      marginLeft: '4px'
                    }} 
                  />
                ) : tab.isPinned ? (
                  <Pin size={10} style={{ color: '#8b949e', transform: 'rotate(45deg)' }} />
                ) : null}

                {/* Close Button */}
                <X 
                  size={12} 
                  onClick={(e) => handleCloseClick(e, tab.id)}
                  style={{
                    marginLeft: '8px',
                    opacity: 0.6,
                    borderRadius: '2px',
                  }}
                  onMouseOver={(e) => e.currentTarget.style.opacity = '1'}
                  onMouseOut={(e) => e.currentTarget.style.opacity = '0.6'}
                />
              </div>
            );
          })}
        </div>

        {/* Action icons (Split, Merge, Settings) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0 12px' }}>
          <span 
            title="Split Horizontally"
            style={{ display: 'inline-flex', cursor: 'pointer' }}
            onClick={(e) => { e.stopPropagation(); splitGroup('horizontal'); }}
          >
            <Rows size={16} style={{ color: '#8b949e' }} />
          </span>
          <span 
            title="Split Vertically"
            style={{ display: 'inline-flex', cursor: 'pointer' }}
            onClick={(e) => { e.stopPropagation(); splitGroup('vertical'); }}
          >
            <Columns size={16} style={{ color: '#8b949e' }} />
          </span>
          {groupOrder.length > 1 && (
            <span 
              title="Close Group"
              style={{ display: 'inline-flex', cursor: 'pointer' }}
              onClick={(e) => { e.stopPropagation(); mergeGroup(groupId); }}
            >
              <Maximize2 size={16} style={{ color: '#da3633' }} />
            </span>
          )}
        </div>
      </div>

      {/* Breadcrumbs for active tab */}
      {activeTab && <Breadcrumbs uri={activeTab.uri} />}

      {/* Editor Body */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        {activeTab && (
          <EditorContainer 
            groupId={groupId}
            activeTab={activeTab}
            monacoAdapter={monacoAdapter}
          />
        )}
      </div>
    </div>
  );
};
