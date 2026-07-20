import React from 'react';

export interface IDropdownOption {
  value: string;
  label: string;
}

export interface IDropdownProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: IDropdownOption[];
  error?: string;
}

export const Dropdown: React.FC<IDropdownProps> = ({
  label,
  options,
  error,
  className = '',
  id,
  ...props
}) => {
  const selectId = id || Math.random().toString(36).substring(7);

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label htmlFor={selectId} className="text-xs font-semibold text-nexus-text-normal select-none">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`w-full bg-nexus-bg-app border rounded px-3 py-1.5 text-sm text-nexus-text-bright transition-all duration-150 outline-none cursor-pointer appearance-none
          ${error ? 'border-red-600 focus:ring-1 focus:ring-red-600' : 'border-nexus-border focus:border-nexus-accent focus:ring-1 focus:ring-nexus-accent'}
          ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-nexus-bg-app text-nexus-text-bright">
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <span className="text-xs text-red-500 font-medium select-none">
          {error}
        </span>
      )}
    </div>
  );
};
