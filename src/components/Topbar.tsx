import React from 'react';
import { Grid3X3, Undo2, Redo2, RotateCcw, Download } from 'lucide-react';

interface TopbarProps {
  gridSize: number;
  onResize: (size: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  undoDisabled: boolean;
  redoDisabled: boolean;
  onReset: () => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  onExport: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  gridSize,
  onResize,
  onUndo,
  onRedo,
  undoDisabled,
  redoDisabled,
  onReset,
  zoom,
  onZoomChange,
  onExport,
}) => {
  return (
    <header className="flex items-center justify-between px-6 py-3 bg-neutral-800 border-b border-neutral-700">
      <h1 className="text-xl font-bold tracking-tight">DotPix Editor</h1>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 bg-neutral-700 px-3 py-1.5 rounded-md">
          <Grid3X3 size={16} className="text-neutral-400" />
          <select 
            value={gridSize} 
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
        
        <div className="flex items-center gap-1 bg-neutral-700 p-1 rounded-md">
          <button 
            onClick={onUndo} disabled={undoDisabled}
            className="p-1.5 hover:bg-neutral-600 disabled:opacity-30 disabled:hover:bg-transparent rounded transition-colors"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 size={18} />
          </button>
          <button 
            onClick={onRedo} disabled={redoDisabled}
            className="p-1.5 hover:bg-neutral-600 disabled:opacity-30 disabled:hover:bg-transparent rounded transition-colors"
            title="Redo (Ctrl+Y)"
          >
            <Redo2 size={18} />
          </button>
        </div>

        <button 
          onClick={onReset}
          className="p-2 bg-neutral-700 hover:bg-red-900/40 text-neutral-300 hover:text-red-400 rounded-md transition-colors"
          title="Reset All Layers"
        >
          <RotateCcw size={18} />
        </button>

        <div className="flex items-center gap-2 bg-neutral-700 px-3 py-1.5 rounded-md">
          <span className="text-xs text-neutral-400">Zoom</span>
          <input 
            type="range" min="5" max="40" value={zoom} 
            onChange={(e) => onZoomChange(parseInt(e.target.value))}
            className="w-24 h-1.5 bg-neutral-600 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        <button 
          onClick={onExport}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-md font-medium transition-colors"
        >
          <Download size={18} />
          Export
        </button>
      </div>
    </header>
  );
};
