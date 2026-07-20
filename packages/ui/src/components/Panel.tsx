import React from 'react';

export interface IPanelProps {
  title: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  onClose?: () => void;
}

export const Panel: React.FC<IPanelProps> = ({
  title,
  icon,
  actions,
  children,
  className = '',
  onClose,
}) => {
  return (
    <div className={`flex flex-col h-full bg-nexus-bg-sidebar border border-nexus-border overflow-hidden select-none ${className}`}>
      {/* Header */}
      <div className="h-9 px-3 border-b border-nexus-border bg-nexus-bg-sidebar flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-1.5 overflow-hidden">
          {icon && <span className="text-nexus-text-muted flex-shrink-0">{icon}</span>}
          <h4 className="text-xs font-semibold text-nexus-text-bright uppercase tracking-wider truncate">{title}</h4>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {actions}
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 hover:bg-nexus-bg-active text-nexus-text-muted hover:text-nexus-text-bright rounded transition-colors text-xs"
              title="Close panel"
            >
              &times;
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-auto bg-nexus-bg-sidebar">
        {children}
      </div>
    </div>
  );
};
