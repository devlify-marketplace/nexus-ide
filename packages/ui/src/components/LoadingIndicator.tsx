import React from 'react';

export interface ILoadingIndicatorProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  fullPage?: boolean;
}

export const LoadingIndicator: React.FC<ILoadingIndicatorProps> = ({
  label = 'Loading...',
  size = 'md',
  fullPage = false,
}) => {
  const spinnerSizes = {
    sm: 'h-4 w-4 stroke-[3]',
    md: 'h-8 w-8 stroke-[2]',
    lg: 'h-12 w-12 stroke-[1.5]',
  };

  const containerClasses = fullPage
    ? 'fixed inset-0 z-[100] bg-nexus-bg-app flex flex-col items-center justify-center gap-3 select-none'
    : 'flex flex-col items-center justify-center gap-2 p-4 select-none';

  return (
    <div className={containerClasses}>
      <svg
        className={`animate-spin text-nexus-accent ${spinnerSizes[size]}`}
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
        />
      </svg>
      {label && (
        <span className="text-xs text-nexus-text-normal font-medium tracking-wide">
          {label}
        </span>
      )}
    </div>
  );
};
