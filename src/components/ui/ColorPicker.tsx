import React, { useState, useRef, useLayoutEffect, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { HexColorPicker } from 'react-colorful';
import { Check } from 'lucide-react';
import { Input } from './Input';

interface ColorPickerProps {
  color: string;
  onChange: (color: string) => void;
  onSelect?: (color: string) => void;
  showConfirm?: boolean;
  size?: 'md' | 'lg';
  className?: string;
  popoverPlacement?: 'right' | 'bottom';
}

export const ColorPicker: React.FC<ColorPickerProps> = ({
  color,
  onChange,
  onSelect,
  showConfirm = false,
  size = 'md',
  className = '',
  popoverPlacement = 'right',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [popoverPos, setPopoverPos] = useState<{ top: number; left: number } | null>(null);
  const [inputValue, setInputValue] = useState(color);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInputValue(color);
  }, [color]);

  useLayoutEffect(() => {
    if (isOpen && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      if (popoverPlacement === 'right') {
        setPopoverPos({
          top: rect.top,
          left: rect.right + 12,
        });
      } else {
        setPopoverPos({
          top: rect.bottom + 8,
          left: rect.left + rect.width / 2,
        });
      }
    } else {
      setPopoverPos(null);
    }
  }, [isOpen, popoverPlacement]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        pickerRef.current && !pickerRef.current.contains(event.target as Node) &&
        triggerRef.current && !triggerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('scroll', () => setIsOpen(false), { capture: true, once: true });
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);

    const hexRegex = /^#?([0-9a-fA-F]{6})$/;
    const match = val.match(hexRegex);
    if (match) {
      const newColor = `#${match[1].toLowerCase()}`;
      onChange(newColor);
    }
  };

  const sizeClasses = {
    md: 'w-12 h-12 rounded-lg border-2',
    lg: 'w-16 h-16 rounded-2xl border-2',
  };

  const popoverStyle = popoverPos ? {
    position: 'fixed' as const,
    top: `${popoverPos.top}px`,
    left: `${popoverPos.left}px`,
    transform: popoverPlacement === 'bottom' ? 'translateX(-50%)' : 'none',
  } : undefined;

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        onClick={() => setIsOpen(!isOpen)}
        className={`${sizeClasses[size]} border-neutral-600 shadow-lg transition-transform hover:scale-105 active:scale-95`}
        style={{ backgroundColor: color }}
      />

      {isOpen && popoverPos && createPortal(
        <div 
          ref={pickerRef}
          style={popoverStyle}
          className="bg-neutral-800 p-4 rounded-xl shadow-2xl border border-neutral-700 z-[1000] animate-in fade-in zoom-in duration-200"
        >
          <div className="custom-color-picker flex flex-col items-center">
            <HexColorPicker color={color} onChange={onChange} />
          </div>
          
          <div className="mt-4 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <div 
                className="w-10 h-10 rounded-lg border border-neutral-600 shadow-sm shrink-0" 
                style={{ backgroundColor: color }} 
              />
              <Input
                value={inputValue}
                onChange={handleInputChange}
                isMonospace={true}
                placeholder="#000000"
                className="py-2"
              />
            </div>
            
            {showConfirm && (
              <button 
                onClick={() => {
                  onSelect?.(color);
                  setIsOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-bold transition-colors shadow-lg active:scale-95"
              >
                <Check size={18} />
                決定
              </button>
            )}
          </div>

          <style>{`
            .custom-color-picker .react-colorful {
              width: 200px;
              height: 240px;
              display: flex;
              flex-direction: column;
              gap: 16px;
            }
            .custom-color-picker .react-colorful__saturation {
              border-radius: 8px;
              border-bottom: none;
              flex-grow: 1;
            }
            .custom-color-picker .react-colorful__hue {
              height: 14px;
              border-radius: 10px;
            }
            .custom-color-picker .react-colorful__hue-pointer,
            .custom-color-picker .react-colorful__saturation-pointer {
              width: 18px;
              height: 18px;
            }
          `}</style>
        </div>,
        document.body
      )}
    </div>
  );
};
