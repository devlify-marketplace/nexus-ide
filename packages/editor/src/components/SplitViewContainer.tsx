/**
 * @nexus/editor — SplitViewContainer Component
 */

import * as React from 'react';
import { useEditorStore } from '../core';
import { MonacoAdapterService } from '../services/monaco-adapter';
import { EditorGroupContainer } from './EditorGroupContainer';

export interface SplitViewContainerProps {
  monacoAdapter: MonacoAdapterService;
}

export const SplitViewContainer: React.FC<SplitViewContainerProps> = ({
  monacoAdapter,
}) => {
  const groupOrder = useEditorStore((state) => state.groupOrder);
  const layout = useEditorStore((state) => state.layout);

  if (groupOrder.length === 0) {
    return null;
  }

  // Single editor layout
  if (groupOrder.length === 1 || layout === 'single') {
    return (
      <div style={{ width: '100%', height: '100%' }}>
        <EditorGroupContainer 
          groupId={groupOrder[0]!} 
          monacoAdapter={monacoAdapter}
        />
      </div>
    );
  }

  const isVertical = layout === 'split-vertical';

  return (
    <div 
      style={{
        display: 'flex',
        flexDirection: isVertical ? 'row' : 'column',
        width: '100%',
        height: '100%',
        gap: '4px',
        backgroundColor: '#0d1117',
      }}
    >
      {groupOrder.map((groupId) => (
        <div 
          key={groupId} 
          style={{ 
            flex: 1, 
            height: '100%', 
            minWidth: 0, 
            minHeight: 0,
            overflow: 'hidden' 
          }}
        >
          <EditorGroupContainer 
            groupId={groupId} 
            monacoAdapter={monacoAdapter}
          />
        </div>
      ))}
    </div>
  );
};
