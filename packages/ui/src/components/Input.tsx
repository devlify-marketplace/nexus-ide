import React from 'react';

export interface IInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<IInputProps> = ({
  label,
  error,
  icon,
  className = '',
  id,
  ...props
}) => {
  const inputId = id || Math.random().toString(36).substring(7);
  
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={inputId} className="text-xs font-semibold text-nexus-text-normal select-none">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {icon && (
          <div className="absolute left-2.5 text-nexus-text-muted flex items-center pointer-events-none">
            {icon}
          </div>
        )}
        <input
          id={inputId}
          className={`w-full bg-nexus-bg-app border rounded px-3 py-1.5 text-sm text-nexus-text-bright placeholder-nexus-text-muted transition-all duration-150 outline-none
            ${icon ? 'pl-8' : ''}
            ${error ? 'border-red-600 focus:ring-1 focus:ring-red-600' : 'border-nexus-border focus:border-nexus-accent focus:ring-1 focus:ring-nexus-accent'}
            ${className}`}
          {...props}
        />
      </div>
      {error && (
        <span className="text-xs text-red-500 font-medium select-none">
          {error}
        </span>
      )}
    </div>
  );
};
