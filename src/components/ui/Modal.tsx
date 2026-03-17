import React from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  maxWidth = 'md',
}) => {
  if (!isOpen) return null;

  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
  };

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200 text-white">
      <div className={`bg-neutral-800 border border-neutral-700 rounded-2xl w-full ${maxWidthClasses[maxWidth]} overflow-hidden shadow-2xl flex flex-col max-h-[90vh]`}>
        {/* Header */}
        <div className="p-4 border-b border-neutral-700 flex items-center justify-between bg-neutral-800/50">
          <h2 className="text-lg font-bold">{title}</h2>
          <button 
            onClick={onClose} 
            className="p-1 hover:bg-neutral-700 rounded-lg transition-colors"
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-auto custom-scrollbar flex-1">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="p-4 bg-neutral-800/50 border-t border-neutral-700">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
