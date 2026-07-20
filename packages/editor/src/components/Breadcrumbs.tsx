/**
 * @nexus/editor — Breadcrumbs Component
 */

import * as React from 'react';
import { ChevronRight, FileCode, Folder } from 'lucide-react';
import { NavigationController } from '../navigation';

export interface BreadcrumbsProps {
  uri: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ uri }) => {
  const navController = React.useMemo(() => new NavigationController(), []);
  const breadcrumbs = navController.getBreadcrumbs(uri);

  if (breadcrumbs.length === 0) {
    return null;
  }

  return (
    <div 
      className="nexus-editor-breadcrumbs"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        padding: '6px 12px',
        fontSize: '12px',
        color: '#8b949e',
        backgroundColor: '#161b22',
        borderBottom: '1px solid #21262d',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        userSelect: 'none',
        overflowX: 'auto',
        whiteSpace: 'nowrap',
      }}
    >
      {breadcrumbs.map((item, index) => (
        <React.Fragment key={item.uri || index}>
          {index > 0 && <ChevronRight size={14} style={{ color: '#484f58', flexShrink: 0 }} />}
          <div 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '4px',
              color: index === breadcrumbs.length - 1 ? '#c9d1d9' : '#8b949e',
              cursor: 'default',
            }}
          >
            {item.isFolder ? (
              <Folder size={14} style={{ color: '#6272a4', flexShrink: 0 }} />
            ) : (
              <FileCode size={14} style={{ color: '#50fa7b', flexShrink: 0 }} />
            )}
            <span>{item.name}</span>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
};
