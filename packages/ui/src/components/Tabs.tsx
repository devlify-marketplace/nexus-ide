import React from 'react';

export interface ITabItem {
  id: string;
  label: string;
  isDirty?: boolean;
  icon?: React.ReactNode;
}

export interface ITabsProps {
  items: ITabItem[];
  activeId: string | null;
  onTabSelect: (id: string) => void;
  onTabClose?: (id: string) => void;
  className?: string;
}

export const Tabs: React.FC<ITabsProps> = ({
  items,
  activeId,
  onTabSelect,
  onTabClose,
  className = '',
}) => {
  return (
    <div className={`flex items-end bg-nexus-bg-sidebar border-b border-nexus-border h-9 select-none overflow-x-auto overflow-y-hidden scrollbar-none ${className}`}>
      {items.map((tab) => {
        const isActive = activeId === tab.id;
        return (
          <div
            key={tab.id}
            onClick={() => onTabSelect(tab.id)}
            className={`group relative h-full px-4 flex items-center gap-2 border-r border-nexus-border text-xs cursor-pointer transition-all duration-100 flex-shrink-0
              ${isActive ? 'bg-nexus-bg-app text-nexus-text-bright border-b-2 border-b-nexus-accent' : 'text-nexus-text-normal hover:bg-nexus-bg-app/40 hover:text-nexus-text-bright'}`}
          >
            {tab.icon && <span className="flex-shrink-0">{tab.icon}</span>}
            <span className="truncate max-w-[120px]">{tab.label}</span>

            {/* Close Button / Dirty Star */}
            <div className="flex items-center justify-center w-4 h-4 ml-1 rounded hover:bg-nexus-bg-active/80 transition-colors">
              {tab.isDirty && !isActive ? (
                <span className="text-[10px] text-nexus-accent font-bold group-hover:hidden">●</span>
              ) : null}
              {onTabClose && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onTabClose(tab.id);
                  }}
                  className={`text-[10px] text-nexus-text-muted hover:text-nexus-text-bright flex items-center justify-center
                    ${tab.isDirty && !isActive ? 'hidden group-hover:flex' : 'flex'}`}
                >
                  &times;
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
