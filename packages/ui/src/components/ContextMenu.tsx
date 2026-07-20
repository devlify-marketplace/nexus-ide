import React, { useEffect, useRef } from 'react';

export interface IContextMenuItem {
  label: string;
  action: () => void;
  icon?: React.ReactNode;
  shortcut?: string;
  danger?: boolean;
  divider?: boolean;
}

export interface IContextMenuProps {
  x: number;
  y: number;
  items: IContextMenuItem[];
  onClose: () => void;
}

export const ContextMenu: React.FC<IContextMenuProps> = ({
  x,
  y,
  items,
  onClose,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [onClose]);

  // Adjust position to fit window bounds
  const adjustedX = typeof window !== 'undefined' ? Math.min(x, window.innerWidth - 220) : x;
  const adjustedY = typeof window !== 'undefined' ? Math.min(y, window.innerHeight - (items.length * 32)) : y;

  return (
    <div
      ref={menuRef}
      style={{ top: adjustedY, left: adjustedX }}
      className="absolute z-50 min-w-[180px] bg-nexus-bg-sidebar border border-nexus-border rounded shadow-lg py-1 flex flex-col select-none"
    >
      {items.map((item, idx) => {
        if (item.divider) {
          return <div key={idx} className="h-[1px] bg-nexus-border my-1" />;
        }
        return (
          <button
            key={idx}
            onClick={() => {
              item.action();
              onClose();
            }}
            className={`w-full px-3 py-1.5 text-xs flex items-center justify-between hover:bg-nexus-bg-active transition-all duration-100 outline-none
              ${item.danger ? 'text-red-500 hover:bg-red-950 hover:text-red-400' : 'text-nexus-text-normal hover:text-nexus-text-bright'}`}
          >
            <div className="flex items-center gap-2">
              {item.icon && <span className="text-nexus-text-muted">{item.icon}</span>}
              <span>{item.label}</span>
            </div>
            {item.shortcut && (
              <span className="text-[10px] text-nexus-text-muted">{item.shortcut}</span>
            )}
          </button>
        );
      })}
    </div>
  );
};
