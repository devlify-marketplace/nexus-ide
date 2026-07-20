import React, { useState } from 'react';

export interface ITooltipProps {
  text: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  children: React.ReactNode;
  delay?: number;
}

export const Tooltip: React.FC<ITooltipProps> = ({
  text,
  position = 'top',
  children,
  delay = 300,
}) => {
  const [visible, setVisible] = useState(false);
  const [timeoutId, setTimeoutId] = useState<number | null>(null);

  const handleMouseEnter = () => {
    const id = window.setTimeout(() => {
      setVisible(true);
    }, delay);
    setTimeoutId(id);
  };

  const handleMouseLeave = () => {
    if (timeoutId) {
      window.clearTimeout(timeoutId);
      setTimeoutId(null);
    }
    setVisible(false);
  };

  const positions = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-1.5',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-1.5',
    left: 'right-full top-1/2 -translate-y-1/2 mr-1.5',
    right: 'left-full top-1/2 -translate-y-1/2 ml-1.5',
  };

  const arrows = {
    top: 'top-full left-1/2 -translate-x-1/2 border-t-nexus-bg-sidebar',
    bottom: 'bottom-full left-1/2 -translate-x-1/2 border-b-nexus-bg-sidebar',
    left: 'left-full top-1/2 -translate-y-1/2 border-l-nexus-bg-sidebar',
    right: 'right-full top-1/2 -translate-y-1/2 border-r-nexus-bg-sidebar',
  };

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
      {visible && (
        <div
          className={`absolute z-[100] whitespace-nowrap bg-nexus-bg-sidebar border border-nexus-border text-[10px] text-nexus-text-bright px-2 py-1 rounded shadow-xl select-none animate-[fadeIn_0.1s_ease-out] ${positions[position]}`}
        >
          {text}
          <div
            className={`absolute border-4 border-transparent ${arrows[position]}`}
          />
        </div>
      )}
    </div>
  );
};
