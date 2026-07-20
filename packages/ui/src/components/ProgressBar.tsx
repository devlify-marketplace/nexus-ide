import React from 'react';

export interface IProgressBarProps {
  progress?: number; // 0 to 100. If undefined, works as indeterminate loading state
  label?: string;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

export const ProgressBar: React.FC<IProgressBarProps> = ({
  progress,
  label,
  size = 'sm',
  className = '',
}) => {
  const isIndeterminate = progress === undefined;

  const heights = {
    xs: 'h-1',
    sm: 'h-1.5',
    md: 'h-2.5',
  };

  return (
    <div className={`flex flex-col gap-1 w-full select-none ${className}`}>
      {(label || !isIndeterminate) && (
        <div className="flex items-center justify-between text-[10px] text-nexus-text-muted">
          {label && <span className="truncate">{label}</span>}
          {!isIndeterminate && <span>{Math.round(progress)}%</span>}
        </div>
      )}
      <div className={`w-full bg-nexus-bg-active rounded-full overflow-hidden ${heights[size]}`}>
        {isIndeterminate ? (
          <div className="h-full bg-nexus-accent rounded-full animate-[progressIndeterminate_1.5s_infinite_linear]" />
        ) : (
          <div
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            className="h-full bg-nexus-accent rounded-full transition-all duration-300 ease-out"
          />
        )}
      </div>
    </div>
  );
};
