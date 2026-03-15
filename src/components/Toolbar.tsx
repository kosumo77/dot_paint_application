import React from 'react';
import { Pencil, Eraser, PaintBucket } from 'lucide-react';
import type { Tool } from '../types';

interface ToolbarProps {
  currentTool: Tool;
  onToolChange: (tool: Tool) => void;
  currentColor: string;
  onColorChange: (color: string) => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  currentTool,
  onToolChange,
  currentColor,
  onColorChange,
}) => {
  return (
    <aside className="w-20 bg-neutral-800 border-r border-neutral-700 flex flex-col items-center py-6 gap-6">
      <div className="flex flex-col gap-3">
        <button 
          onClick={() => onToolChange('pencil')}
          className={`p-3 rounded-xl transition-all ${currentTool === 'pencil' ? 'bg-blue-600 shadow-lg scale-110' : 'bg-neutral-700 hover:bg-neutral-600'}`}
          title="Pencil"
        >
          <Pencil size={24} />
        </button>
        <button 
          onClick={() => onToolChange('eraser')}
          className={`p-3 rounded-xl transition-all ${currentTool === 'eraser' ? 'bg-blue-600 shadow-lg scale-110' : 'bg-neutral-700 hover:bg-neutral-600'}`}
          title="Eraser"
        >
          <Eraser size={24} />
        </button>
        <button 
          onClick={() => onToolChange('fill')}
          className={`p-3 rounded-xl transition-all ${currentTool === 'fill' ? 'bg-blue-600 shadow-lg scale-110' : 'bg-neutral-700 hover:bg-neutral-600'}`}
          title="Fill"
        >
          <PaintBucket size={24} />
        </button>
      </div>

      <div className="w-10 h-1 bg-neutral-700 rounded-full" />

      <div className="flex flex-col gap-4 items-center">
        <input 
          type="color" 
          value={currentColor} 
          onChange={(e) => onColorChange(e.target.value)}
          className="w-12 h-12 rounded-lg cursor-pointer bg-transparent border-none"
        />
        <div className="grid grid-cols-2 gap-1">
          {['#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#ffff00'].map(c => (
            <button 
              key={c}
              onClick={() => onColorChange(c)}
              className="w-5 h-5 rounded-sm border border-neutral-600"
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
    </aside>
  );
};
