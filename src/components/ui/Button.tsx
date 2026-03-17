import React from 'react';
import { Icon, type IconName } from './Icon';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label?: string;
  iconLeft?: IconName;
  iconRight?: IconName;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  label,
  iconLeft,
  iconRight,
  variant = 'secondary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const baseStyles = 'flex items-center justify-center gap-2 rounded-md font-medium transition-all active:scale-95 disabled:opacity-30 disabled:pointer-events-none';
  
  const variantStyles = {
    primary: 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20',
    secondary: 'bg-neutral-700 hover:bg-neutral-600 text-white',
    ghost: 'hover:bg-neutral-700 text-neutral-300 hover:text-white',
    danger: 'bg-red-900/20 hover:bg-red-900/40 text-red-400 border border-red-900/50',
  };

  const sizeStyles = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2.5 text-base rounded-xl font-bold',
  };

  return (
    <button 
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {iconLeft && <Icon name={iconLeft} size={size === 'lg' ? 20 : 18} className={variant === 'secondary' ? 'text-neutral-400' : ''} />}
      {label || children}
      {iconRight && <Icon name={iconRight} size={size === 'lg' ? 20 : 18} />}
    </button>
  );
};
