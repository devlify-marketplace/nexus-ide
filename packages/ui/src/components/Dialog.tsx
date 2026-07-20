import React, { useEffect } from 'react';
import { Button } from './Button';

export interface IDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Dialog: React.FC<IDialogProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = 'md',
}) => {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Dialog container */}
      <div
        className={`relative w-full ${sizes[size]} bg-nexus-bg-sidebar border border-nexus-border rounded-lg shadow-2xl flex flex-col max-h-[85vh] overflow-hidden transform transition-all animate-[scaleIn_0.15s_ease-out]`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-nexus-border select-none">
          <h3 className="font-semibold text-sm text-nexus-text-bright">{title}</h3>
          <button
            onClick={onClose}
            className="text-nexus-text-muted hover:text-nexus-text-bright transition-colors text-lg"
          >
            &times;
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 text-sm text-nexus-text-normal">
          {children}
        </div>

        {/* Footer */}
        {footer ? (
          <div className="px-4 py-3 border-t border-nexus-border bg-nexus-bg-app flex justify-end gap-2">
            {footer}
          </div>
        ) : (
          <div className="px-4 py-3 border-t border-nexus-border bg-nexus-bg-app flex justify-end gap-2">
            <Button onClick={onClose} size="sm">
              Close
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
