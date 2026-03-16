import React from 'react';

interface GridOverlayProps {
  width: number;
  height: number;
  zoom: number;
  visible: boolean;
}

export const GridOverlay: React.FC<GridOverlayProps> = ({ width, height, zoom, visible }) => {
  if (!visible) return null;

  return (
    <div 
      className="absolute inset-0 pointer-events-none"
      style={{
        width: width * zoom,
        height: height * zoom,
        backgroundSize: `${zoom}px ${zoom}px`,
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${zoom}' height='${zoom}' viewBox='0 0 ${zoom} ${zoom}'%3E%3Cpath d='M ${zoom} 0 L 0 0 0 ${zoom}' fill='none' stroke='rgba(0,0,0,0.4)' stroke-width='1' stroke-dasharray='1,1'/%3E%3C/svg%3E")`,
        backgroundPosition: '0 0'
      }}
    />
  );
};
