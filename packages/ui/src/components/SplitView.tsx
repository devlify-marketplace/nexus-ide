import React, { useRef, useState, useEffect } from 'react';

export interface ISplitViewProps {
  orientation?: 'horizontal' | 'vertical';
  initialSplitRatio?: number; // ratio of first panel (e.g. 0.3)
  first: React.ReactNode;
  second: React.ReactNode;
  minSize?: number; // min size of either panel in pixels
  className?: string;
  onResize?: (ratio: number) => void;
}

export const SplitView: React.FC<ISplitViewProps> = ({
  orientation = 'horizontal',
  initialSplitRatio = 0.5,
  first,
  second,
  minSize = 100,
  className = '',
  onResize,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ratio, setRatio] = useState(initialSplitRatio);
  const [isResizing, setIsResizing] = useState(false);

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();

      let nextRatio = 0.5;
      if (orientation === 'horizontal') {
        const posX = e.clientX - rect.left;
        nextRatio = posX / rect.width;
        // Clamp min size
        const minRatio = minSize / rect.width;
        nextRatio = Math.max(minRatio, Math.min(1 - minRatio, nextRatio));
      } else {
        const posY = e.clientY - rect.top;
        nextRatio = posY / rect.height;
        // Clamp min size
        const minRatio = minSize / rect.height;
        nextRatio = Math.max(minRatio, Math.min(1 - minRatio, nextRatio));
      }

      setRatio(nextRatio);
      onResize?.(nextRatio);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, orientation, minSize, onResize]);

  const flexDir = orientation === 'horizontal' ? 'flex-row' : 'flex-col';
  const handleCursor = orientation === 'horizontal' ? 'cursor-col-resize w-1 h-full' : 'cursor-row-resize h-1 w-full';
  
  return (
    <div
      ref={containerRef}
      className={`flex w-full h-full overflow-hidden ${flexDir} ${className}`}
    >
      {/* First Panel */}
      <div
        style={{
          flex: ratio,
          width: orientation === 'horizontal' ? '0' : '100%',
          height: orientation === 'vertical' ? '0' : '100%',
        }}
        className="overflow-hidden"
      >
        {first}
      </div>

      {/* Resize Handle */}
      <div
        onMouseDown={startResize}
        className={`bg-nexus-border hover:bg-nexus-accent/60 transition-colors flex-shrink-0 relative z-25 ${handleCursor}`}
      />

      {/* Second Panel */}
      <div
        style={{
          flex: 1 - ratio,
          width: orientation === 'horizontal' ? '0' : '100%',
          height: orientation === 'vertical' ? '0' : '100%',
        }}
        className="overflow-hidden"
      >
        {second}
      </div>
    </div>
  );
};
