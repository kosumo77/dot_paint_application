import React from 'react';

interface CanvasStatusBarProps {
  width: number;
  height: number;
  showGrid: boolean;
  onGridToggle: (show: boolean) => void;
}

export const CanvasStatusBar: React.FC<CanvasStatusBarProps> = ({
  width,
  height,
  showGrid,
  onGridToggle,
}) => (
  <div className="absolute bottom-6 right-6 flex items-center gap-4 bg-neutral-800/80 backdrop-blur-md px-4 py-2 rounded-full border border-neutral-700 text-xs text-neutral-400 shadow-lg">
    <span className="font-mono">{width} x {height} px</span>
    <div className="w-px h-3 bg-neutral-600" />
    <label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
      <input 
        type="checkbox" 
        checked={showGrid} 
        onChange={(e) => onGridToggle(e.target.checked)} 
        className="rounded bg-neutral-700 border-neutral-600 cursor-pointer" 
      />
      Grid
    </label>
  </div>
);
