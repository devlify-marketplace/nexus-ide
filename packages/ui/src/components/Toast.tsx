import React from 'react';
import { Button } from './Button';

export interface IToastProps {
  id: string;
  kind: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message?: string;
  action?: {
    label: string;
    handler: () => void;
  };
  onDismiss: (id: string) => void;
}

export const Toast: React.FC<IToastProps> = ({
  id,
  kind,
  title,
  message,
  action,
  onDismiss,
}) => {
  const borderColors = {
    info: 'border-l-blue-500',
    success: 'border-l-green-500',
    warning: 'border-l-yellow-500',
    error: 'border-l-red-500',
  };

  const icons = {
    info: (
      <svg className="h-4 w-4 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    success: (
      <svg className="h-4 w-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    warning: (
      <svg className="h-4 w-4 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
    error: (
      <svg className="h-4 w-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  };

  return (
    <div
      className={`min-w-[300px] max-w-[380px] bg-nexus-bg-sidebar border-l-4 ${borderColors[kind]} border border-nexus-border rounded shadow-2xl p-3 flex gap-3 transform transition-all duration-200 animate-[slideInRight_0.2s_ease-out]`}
    >
      <div className="flex-shrink-0 mt-0.5">{icons[kind]}</div>
      <div className="flex-1 flex flex-col gap-1 select-none">
        <h4 className="text-xs font-semibold text-nexus-text-bright">{title}</h4>
        {message && <p className="text-[11px] text-nexus-text-normal leading-relaxed">{message}</p>}
        {action && (
          <div className="mt-1">
            <Button
              size="sm"
              variant="primary"
              onClick={() => {
                action.handler();
                onDismiss(id);
              }}
              className="text-[10px] py-0.5 px-2"
            >
              {action.label}
            </Button>
          </div>
        )}
      </div>
      <button
        onClick={() => onDismiss(id)}
        className="flex-shrink-0 text-nexus-text-muted hover:text-nexus-text-bright self-start text-xs"
      >
        &times;
      </button>
    </div>
  );
};
