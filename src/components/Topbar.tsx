import React from 'react';

interface TopbarProps {
  children: React.ReactNode;
}

export const Topbar: React.FC<TopbarProps> = ({ children }) => {
  return (
    <header className="flex items-center justify-between px-6 py-3 bg-neutral-800 border-b border-neutral-700">
      <h1 className="text-xl font-bold tracking-tight">DotPix Editor</h1>
      <div className="flex items-center gap-4">
        {children}
      </div>
    </header>
  );
};
