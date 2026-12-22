import React from 'react';
import { Icon } from '../ui/Icon';

interface GridSizeSelectorProps {
  currentSize: number;
  onResize: (size: number) => void;
}

export const GridSizeSelector: React.FC<GridSizeSelectorProps> = ({
  currentSize,
  onResize,
}) => (
  <div className="relative flex items-center gap-2 bg-neutral-700 hover:bg-neutral-600 px-3 py-1.5 rounded-md transition-colors cursor-pointer group">
    {/* Visual elements */}
    <Icon name="grid" size={16} className="text-neutral-400 group-hover:text-neutral-300" />
    <span className="text-sm font-medium text-neutral-200">
      {currentSize} x {currentSize}
    </span>
    
    {/* Invisible select that covers the entire container */}
    <select 
      value={currentSize} 
      onChange={(e) => onResize(parseInt(e.target.value))}
      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer appearance-none"
      aria-label="Grid Size"
    >
      {[16, 32, 64, 128].map(size => (
        <option key={size} value={size} className="bg-neutral-800 text-white">
          {size} x {size}
        </option>
      ))}
    </select>
  </div>
);
