import React, { useState } from 'react';
import { Icon } from './Icon';
import { ColorPicker } from './ColorPicker';

interface ColorReplaceModalProps {
  onClose: () => void;
  onReplace: (sourceHex: string, targetHex: string, tolerance: number) => void;
  currentSelectedColor: string;
  layerPalette?: string[];
}

// Persist values outside the component lifecycle to remember them when reopening
let lastUsedSourceColor: string | null = null;
let lastUsedTargetColor: string = '#0000ff';
let lastUsedTolerance: number = 10;

export const ColorReplaceModal: React.FC<ColorReplaceModalProps> = ({
  onClose,
  onReplace,
  currentSelectedColor,
  layerPalette = [],
}) => {
  // Use the persisted values or the current selected color if it's the first time
  const [sourceColor, setSourceColor] = useState(lastUsedSourceColor || currentSelectedColor);
  const [targetColor, setTargetColor] = useState(lastUsedTargetColor);
  const [tolerance, setTolerance] = useState(lastUsedTolerance);

  const handleApply = () => {
    // Save to persistence variables before closing
    lastUsedSourceColor = sourceColor;
    lastUsedTargetColor = targetColor;
    lastUsedTolerance = tolerance;
    onReplace(sourceColor, targetColor, tolerance);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-neutral-800 border border-neutral-700 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
        <div className="p-4 border-b border-neutral-700 flex items-center justify-between bg-neutral-800/50">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <span className="text-blue-400">一括色置換</span>
          </h2>
          <button onClick={onClose} className="p-1 hover:bg-neutral-700 rounded-lg transition-colors">
            <Icon name="close" size={20} />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
          {/* Color Selection Area */}
          <div className="flex items-center justify-center gap-6">
            <div className="flex flex-col items-center gap-3">
              <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">置換元</span>
              <ColorPicker 
                color={sourceColor} 
                onChange={setSourceColor} 
                size="lg" 
                popoverPlacement="bottom" 
              />
              <span className="text-[10px] font-mono text-neutral-400 uppercase">{sourceColor}</span>
            </div>

            <Icon name="down" className="text-neutral-600 mt-4 -rotate-90" size={24} />

            <div className="flex flex-col items-center gap-3">
              <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">置換先</span>
              <ColorPicker 
                color={targetColor} 
                onChange={setTargetColor} 
                size="lg" 
                popoverPlacement="bottom" 
              />
              <span className="text-[10px] font-mono text-neutral-400 uppercase">{targetColor}</span>
            </div>
          </div>

          {/* Layer Palette Quick Pick */}
          {layerPalette.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-neutral-400 uppercase tracking-wider">
                <Icon name="plus" size={14} />
                <span>現在のレイヤーから色を選択</span>
              </div>
              <div className="flex flex-wrap gap-1.5 justify-center bg-neutral-900/30 p-3 rounded-xl border border-neutral-700/50">
                {layerPalette.map((c, i) => (
                  <button 
                    key={`rp-${c}-${i}`}
                    onClick={() => setSourceColor(c)}
                    className={`w-7 h-7 rounded-lg border-2 transition-all hover:scale-110 ${sourceColor === c ? 'border-blue-500 shadow-lg shadow-blue-500/20 z-10 scale-110' : 'border-neutral-700 opacity-70 hover:opacity-100'}`}
                    style={{ backgroundColor: c }}
                    title={c}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Tolerance Slider */}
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
            <div className="flex justify-between text-[10px] text-neutral-500 font-bold px-1 uppercase tracking-tighter">
              <span>完全一致</span>
              <span>広範囲</span>
            </div>
          </div>
        </div>

        <div className="p-4 bg-neutral-800/50 border-t border-neutral-700 flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 px-4 bg-neutral-700 hover:bg-neutral-600 rounded-xl font-bold transition-colors text-sm">キャンセル</button>
          <button onClick={handleApply} className="flex-[2] py-3 px-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-900/20 text-sm active:scale-95"><Icon name="check" size={18} />置換を実行</button>
        </div>
      </div>
    </div>
  );
};
