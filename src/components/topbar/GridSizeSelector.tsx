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
  <div className="flex items-center gap-2 bg-neutral-700 px-3 py-1.5 rounded-md">
    <Icon name="grid" size={16} className="text-neutral-400" />
    <select 
      value={currentSize} 
      onChange={(e) => onResize(parseInt(e.target.value))}
      className="bg-transparent text-sm focus:outline-none cursor-pointer appearance-none"
    >
      {[16, 32, 64, 128].map(size => (
        <option key={size} value={size} className="bg-neutral-800 text-white">
          {size} x {size}
        </option>
      ))}
    </select>
  </div>
);
