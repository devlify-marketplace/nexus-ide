import React from 'react';

export interface ICardProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  hoverable?: boolean;
}

export const Card: React.FC<ICardProps> = ({
  title,
  subtitle,
  children,
  footer,
  className = '',
  hoverable = false,
}) => {
  return (
    <div
      className={`bg-nexus-bg-sidebar border border-nexus-border rounded flex flex-col overflow-hidden transition-all duration-150
        ${hoverable ? 'hover:border-nexus-accent/40 hover:shadow-lg' : ''}
        ${className}`}
    >
      {(title || subtitle) && (
        <div className="px-3 py-2 border-b border-nexus-border select-none">
          {title && <h4 className="text-xs font-semibold text-nexus-text-bright">{title}</h4>}
          {subtitle && <p className="text-[10px] text-nexus-text-muted mt-0.5">{subtitle}</p>}
        </div>
      )}
      <div className="flex-1 p-3 text-xs text-nexus-text-normal">{children}</div>
      {footer && (
        <div className="px-3 py-2 border-t border-nexus-border bg-nexus-bg-app/40">{footer}</div>
      )}
    </div>
  );
};
