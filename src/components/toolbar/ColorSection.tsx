import React from 'react';
import { ColorPicker } from '../ColorPicker';

interface ColorSectionProps {
  currentColor: string;
  onColorPreview: (color: string) => void;
  onColorSelect: (color: string) => void;
  colorHistory: string[];
  layerPalette: string[];
}

export const ColorSection: React.FC<ColorSectionProps> = ({
  currentColor,
  onColorPreview,
  onColorSelect,
  colorHistory,
  layerPalette,
}) => {
  return (
    <div className="flex-1 overflow-y-auto w-full custom-scrollbar flex flex-col items-center gap-6 px-2">
      <ColorPicker 
        color={currentColor} 
        onChange={onColorPreview} 
        onSelect={onColorSelect} 
        showConfirm={true} 
        size="md" 
      />

      {layerPalette.length > 0 && (
        <div className="flex flex-col items-center gap-2 w-full">
          <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-tighter">Layer</span>
          <div className="grid grid-cols-2 gap-1 w-full justify-items-center">
            {layerPalette.map((c, i) => (
              <button key={`lp-${c}-${i}`} onClick={() => onColorSelect(c)} className="w-6 h-6 rounded-sm border border-neutral-600 hover:scale-110 transition-transform shadow-sm" style={{ backgroundColor: c }} title={`Layer color: ${c}`} />
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col items-center gap-2 w-full pb-6">
        <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-tighter">Recent</span>
        <div className="grid grid-cols-2 gap-1 w-full justify-items-center">
          {colorHistory.map((c, i) => (
            <button key={`ch-${c}-${i}`} onClick={() => onColorSelect(c)} className="w-6 h-6 rounded-sm border border-neutral-600 hover:scale-110 transition-transform shadow-sm opacity-60 hover:opacity-100" style={{ backgroundColor: c }} title={`History: ${c}`} />
          ))}
        </div>
      </div>
    </div>
  );
};
