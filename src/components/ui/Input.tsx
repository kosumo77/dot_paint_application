import React from 'react';
import { Icon, type IconName } from './Icon';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: IconName;
  isMonospace?: boolean;
  error?: string;
  containerClassName?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  icon,
  isMonospace = false,
  error,
  containerClassName = '',
  className = '',
  ...props
}) => {
  const baseInputStyles = "w-full bg-neutral-900 border border-neutral-700 rounded-lg px-3 py-2 text-sm transition-all focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder:text-neutral-600 text-neutral-200 shadow-inner";
  const monoStyles = isMonospace ? "font-mono uppercase tracking-wider" : "";
  const errorStyles = error ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "";

  return (
    <div className={`flex flex-col gap-1.5 w-full ${containerClassName}`}>
      {label && (
        <label className="text-xs font-bold text-neutral-500 uppercase tracking-tight ml-1">
          {label}
        </label>
      )}
      <div className="relative group">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 pointer-events-none group-focus-within:text-blue-500 transition-colors">
            <Icon name={icon} size={14} />
          </div>
        )}
        <input
          className={`${baseInputStyles} ${monoStyles} ${errorStyles} ${icon ? 'pl-9' : ''} ${className}`}
          {...props}
        />
      </div>
      {error && (
        <span className="text-[10px] text-red-400 ml-1 mt-0.5 font-medium animate-in slide-in-from-top-1">
          {error}
        </span>
      )}
    </div>
  );
};
