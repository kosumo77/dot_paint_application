import React from 'react';

interface ZoomControlProps {
  zoom: number;
  onZoomChange: (zoom: number) => void;
}

export const ZoomControl: React.FC<ZoomControlProps> = ({ zoom, onZoomChange }) => (
  <div className="flex items-center gap-2 bg-neutral-700 px-3 py-1.5 rounded-md">
    <span className="text-xs text-neutral-400">Zoom</span>
    <input 
      type="range" min="5" max="40" value={zoom} 
      onChange={(e) => onZoomChange(parseInt(e.target.value))}
      className="w-24 h-1.5 bg-neutral-600 rounded-lg appearance-none cursor-pointer"
    />
  </div>
);
