import React from 'react';

interface ToolbarProps {
  children: React.ReactNode;
}

export const Toolbar: React.FC<ToolbarProps> = ({ children }) => {
  return (
    <aside className="w-20 bg-neutral-800 border-r border-neutral-700 flex flex-col items-center py-6 gap-6 relative z-50">
      {children}
    </aside>
  );
};
