import React, { useState } from 'react';
import { Icon } from '../ui/Icon';
import { Button } from '../ui/Button';
import { ColorPicker } from '../ui/ColorPicker';
import { ColorPalette } from '../ui/ColorPalette';
import { Modal } from '../ui/Modal';

interface ColorReplaceModalProps {
  onClose: () => void;
  onReplace: (sourceHex: string, targetHex: string, tolerance: number) => void;
  currentSelectedColor: string;
  layerPalette?: string[];
}

let lastUsedSourceColor: string | null = null;
let lastUsedTargetColor: string = '#0000ff';
let lastUsedTolerance: number = 10;

export const ColorReplaceModal: React.FC<ColorReplaceModalProps> = ({
  onClose,
  onReplace,
  currentSelectedColor,
  layerPalette = [],
}) => {
  const [sourceColor, setSourceColor] = useState(lastUsedSourceColor || currentSelectedColor);
  const [targetColor, setTargetColor] = useState(lastUsedTargetColor);
  const [tolerance, setTolerance] = useState(lastUsedTolerance);

  const handleApply = () => {
    lastUsedSourceColor = sourceColor;
    lastUsedTargetColor = targetColor;
    lastUsedTolerance = tolerance;
    onReplace(sourceColor, targetColor, tolerance);
  };

  const footer = (
    <div className="flex gap-3">
      <Button label="キャンセル" onClick={onClose} className="flex-1" />
      <Button label="置換を実行" iconLeft="check" onClick={handleApply} variant="primary" size="lg" className="flex-[2]" />
    </div>
  );

  return (
    <Modal isOpen={true} onClose={onClose} title="一括色置換" footer={footer}>
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-center gap-6">
          <div className="flex flex-col items-center gap-3">
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">置換元</span>
            <ColorPicker color={sourceColor} onChange={setSourceColor} size="lg" popoverPlacement="bottom" />
            <span className="text-[10px] font-mono text-neutral-400 uppercase">{sourceColor}</span>
          </div>
          <Icon name="down" className="text-neutral-600 mt-4 -rotate-90" size={24} />
          <div className="flex flex-col items-center gap-3">
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">置換先</span>
            <ColorPicker color={targetColor} onChange={setTargetColor} size="lg" popoverPlacement="bottom" />
            <span className="text-[10px] font-mono text-neutral-400 uppercase">{targetColor}</span>
          </div>
        </div>

        <ColorPalette 
          label="現在のレイヤーから色を選択" 
          colors={layerPalette} 
          onColorSelect={setSourceColor} 
          columns={8} 
          size="md" 
        />

        <div className="space-y-4 pt-2">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-neutral-300">色の許容範囲</span>
              <div className="group relative">
                <Icon name="info" size={14} className="text-neutral-500 cursor-help" />
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-neutral-900 text-[10px] text-neutral-300 rounded shadow-xl border border-neutral-700 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-10">
                  明度や彩度の変化（相対的な差）を保ったまま、色相を変更します。
                </div>
              </div>
            </div>
            <span className="text-sm font-mono text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded">{tolerance}%</span>
          </div>
          <input type="range" min="0" max="100" value={tolerance} onChange={(e) => setTolerance(parseInt(e.target.value))} className="w-full h-2 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-blue-500" />
          <div className="flex justify-between text-[10px] text-neutral-500 font-bold px-1 uppercase tracking-tighter"><span>完全一致</span><span>広範囲</span></div>
        </div>
      </div>
    </Modal>
  );
};
