import React from 'react';
import { Icon } from '../ui/Icon';
import type { Tool } from '../../types';

interface ToolGroupProps {
  currentTool: Tool;
  onToolChange: (tool: Tool) => void;
  brushSize: number;
  onBrushSizeChange: (size: number) => void;
}

export const ToolGroup: React.FC<ToolGroupProps> = ({
  currentTool,
  onToolChange,
  brushSize,
  onBrushSizeChange,
}) => {
  return (
    <div className="flex flex-col gap-3">
      <button onClick={() => onToolChange('pencil')} className={`p-3 rounded-xl transition-all ${currentTool === 'pencil' ? 'bg-blue-600 shadow-lg scale-110' : 'bg-neutral-700 hover:bg-neutral-600'}`} title="Pencil"><Icon name="pencil" size={24} /></button>
      
      <div className="relative group">
        <button onClick={() => onToolChange('brush')} className={`p-3 rounded-xl transition-all ${currentTool === 'brush' ? 'bg-blue-600 shadow-lg scale-110' : 'bg-neutral-700 hover:bg-neutral-600'}`} title="Brush"><Icon name="brush" size={24} /></button>
        {currentTool === 'brush' && (
          <div className="absolute left-16 top-0 bg-neutral-800 border border-neutral-700 p-2 rounded-xl shadow-2xl flex flex-col gap-2 z-[60]">
            <span className="text-[10px] font-bold text-neutral-500 uppercase text-center">Size</span>
            {[2, 3, 4, 8].map(size => (
              <button
                key={size}
                onClick={() => onBrushSizeChange(size)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors ${brushSize === size ? 'bg-blue-600 text-white' : 'bg-neutral-700 text-neutral-400 hover:bg-neutral-600'}`}
              >
                {size}
              </button>
            ))}
          </div>
        )}
      </div>

      <button onClick={() => onToolChange('eraser')} className={`p-3 rounded-xl transition-all ${currentTool === 'eraser' ? 'bg-blue-600 shadow-lg scale-110' : 'bg-neutral-700 hover:bg-neutral-600'}`} title="Eraser"><Icon name="eraser" size={24} /></button>
      <button onClick={() => onToolChange('fill')} className={`p-3 rounded-xl transition-all ${currentTool === 'fill' ? 'bg-blue-600 shadow-lg scale-110' : 'bg-neutral-700 hover:bg-neutral-600'}`} title="Fill"><Icon name="fill" size={24} /></button>
      <button onClick={() => onToolChange('eyedropper')} className={`p-3 rounded-xl transition-all ${currentTool === 'eyedropper' ? 'bg-blue-600 shadow-lg scale-110' : 'bg-neutral-700 hover:bg-neutral-600'}`} title="Eyedropper"><Icon name="eyedropper" size={24} /></button>
    </div>
  );
};
