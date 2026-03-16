import React from 'react';

interface CanvasContainerProps {
  children: React.ReactNode;
}

export const CanvasContainer: React.FC<CanvasContainerProps> = ({ children }) => {
  return (
    <main 
      className="flex-1 overflow-auto flex items-center justify-center p-12 relative custom-scrollbar"
      style={{
        backgroundColor: '#ffffff',
        backgroundImage: 'linear-gradient(45deg, #f0f0f0 25%, transparent 25%), linear-gradient(-45deg, #f0f0f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f0f0f0 75%), linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)',
        backgroundSize: '20px 20px',
        backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px'
      }}
    >
      {children}
    </main>
  );
};
