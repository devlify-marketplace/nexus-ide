import React from 'react';

export interface IListItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  secondaryLabel?: string;
  badge?: string;
}

export interface IListProps<T = IListItem> {
  items: T[];
  renderItem?: (item: T, idx: number) => React.ReactNode;
  onItemClick?: (item: T) => void;
  selectedId?: string;
  className?: string;
}

export const List: React.FC<IListProps> = ({
  items,
  renderItem,
  onItemClick,
  selectedId,
  className = '',
}) => {
  return (
    <div className={`flex flex-col w-full select-none ${className}`}>
      {items.map((item, idx) => {
        if (renderItem) {
          return renderItem(item, idx);
        }

        const isSelected = selectedId === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onItemClick?.(item)}
            className={`w-full px-3 py-2 text-xs flex items-center justify-between text-left transition-all duration-100 outline-none
              ${isSelected ? 'bg-nexus-bg-active text-nexus-text-bright font-semibold' : 'text-nexus-text-normal hover:bg-nexus-bg-active/50 hover:text-nexus-text-bright'}`}
          >
            <div className="flex items-center gap-2 overflow-hidden">
              {item.icon && <span className="text-nexus-text-muted flex-shrink-0">{item.icon}</span>}
              <span className="truncate">{item.label}</span>
            </div>
            <div className="flex items-center gap-1.5 ml-2 flex-shrink-0">
              {item.secondaryLabel && (
                <span className="text-[10px] text-nexus-text-muted">{item.secondaryLabel}</span>
              )}
              {item.badge && (
                <span className="px-1.5 py-0.5 text-[9px] font-bold bg-nexus-accent/20 text-nexus-accent rounded-full">
                  {item.badge}
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
};
