import React from 'react';
import { ColorPicker } from '../ui/ColorPicker';
import { ColorPalette } from '../ui/ColorPalette';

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

      <ColorPalette 
        label="Layer" 
        colors={layerPalette} 
        onColorSelect={onColorSelect} 
      />

      <div className="w-10 h-px bg-neutral-700 shrink-0" />

      <ColorPalette 
        label="Recent" 
        colors={colorHistory} 
        onColorSelect={onColorSelect} 
      />
    </div>
  );
};
