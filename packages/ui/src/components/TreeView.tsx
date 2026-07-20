import React from 'react';

export interface ITreeNode {
  path: string;
  name: string;
  type: 'file' | 'directory';
  children?: ITreeNode[];
}

export interface ITreeViewProps {
  nodes: ITreeNode[];
  expandedNodes: Set<string>;
  selectedPath: string | null;
  onNodeClick: (node: ITreeNode) => void;
  onNodeToggle: (path: string) => void;
  level?: number;
}

export const TreeView: React.FC<ITreeViewProps> = ({
  nodes,
  expandedNodes,
  selectedPath,
  onNodeClick,
  onNodeToggle,
  level = 0,
}) => {
  return (
    <div className="flex flex-col w-full select-none">
      {nodes.map((node) => {
        const isExpanded = expandedNodes.has(node.path);
        const isSelected = selectedPath === node.path;
        const isDir = node.type === 'directory';

        return (
          <div key={node.path} className="flex flex-col w-full">
            {/* Row */}
            <button
              onClick={() => {
                if (isDir) {
                  onNodeToggle(node.path);
                }
                onNodeClick(node);
              }}
              style={{ paddingLeft: `${level * 12 + 8}px` }}
              className={`w-full py-1 text-xs flex items-center gap-1.5 transition-all duration-75 text-left outline-none
                ${isSelected ? 'bg-nexus-bg-active text-nexus-text-bright font-semibold' : 'text-nexus-text-normal hover:bg-nexus-bg-active/30 hover:text-nexus-text-bright'}`}
            >
              {/* Chevron for folder */}
              {isDir ? (
                <svg
                  className={`h-3 w-3 text-nexus-text-muted transform transition-transform duration-100 ${isExpanded ? 'rotate-90' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              ) : (
                <div className="w-3" />
              )}

              {/* Folder/File icon */}
              {isDir ? (
                <svg className="h-3.5 w-3.5 text-yellow-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                </svg>
              ) : (
                <svg className="h-3.5 w-3.5 text-nexus-text-muted flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              )}

              <span className="truncate">{node.name}</span>
            </button>

            {/* Children (Recursive) */}
            {isDir && isExpanded && node.children && (
              <TreeView
                nodes={node.children}
                expandedNodes={expandedNodes}
                selectedPath={selectedPath}
                onNodeClick={onNodeClick}
                onNodeToggle={onNodeToggle}
                level={level + 1}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};
