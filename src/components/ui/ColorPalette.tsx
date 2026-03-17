import React from 'react';

interface ColorPaletteProps {
  colors: string[];
  onColorSelect: (color: string) => void;
  label?: string;
  columns?: number;
  size?: 'sm' | 'md';
}

export const ColorPalette: React.FC<ColorPaletteProps> = ({
  colors,
  onColorSelect,
  label,
  columns = 2,
  size = 'sm',
}) => {
  if (colors.length === 0) return null;

  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-7 h-7',
  };

  const gridColsClasses = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
    5: 'grid-cols-5',
    6: 'grid-cols-6',
    8: 'grid-cols-8',
  };

  return (
    <div className="flex flex-col items-center gap-2 w-full">
      {label && (
        <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-tighter">
          {label}
        </span>
      )}
      <div className={`grid ${gridColsClasses[columns as keyof typeof gridColsClasses] || 'grid-cols-2'} gap-1.5 w-full justify-items-center`}>
        {colors.map((c, i) => (
          <button 
            key={`${c}-${i}`} 
            onClick={() => onColorSelect(c)} 
            className={`${sizeClasses[size]} rounded-sm border border-neutral-600 hover:scale-110 transition-transform shadow-sm`}
            style={{ backgroundColor: c }} 
            title={c}
          />
        ))}
      </div>
    </div>
  );
};
