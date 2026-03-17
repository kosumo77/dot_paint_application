import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Icon } from '../ui/Icon';
import { Button } from '../ui/Button';
import { ColorPicker } from '../ui/ColorPicker';
import { ColorPalette } from '../ui/ColorPalette';
import { Modal } from '../ui/Modal';
import { hexToRgb, rgbToHsl, hslToRgb, rgbToHex, getSquaredDistance } from '../../utils/colorUtils';
import type { Project } from '../../types';

interface ColorReplaceModalProps {
  onClose: () => void;
  onReplace: (sourceHex: string, targetHex: string, tolerance: number) => void;
  currentSelectedColor: string;
  layerPalette?: string[];
  project: Project;
  activeLayerId: string;
}

let lastUsedSourceColor: string | null = null;
let lastUsedTargetColor: string = '#0000ff';
let lastUsedTolerance: number = 10;

export const ColorReplaceModal: React.FC<ColorReplaceModalProps> = ({
  onClose,
  onReplace,
  currentSelectedColor,
  layerPalette = [],
  project,
  activeLayerId,
}) => {
  const [sourceColor, setSourceColor] = useState(lastUsedSourceColor || currentSelectedColor);
  const [targetColor, setTargetColor] = useState(lastUsedTargetColor);
  const [tolerance, setTolerance] = useState(lastUsedTolerance);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  const activeLayer = useMemo(() => 
    project.layers.find(l => l.id === activeLayerId) || project.layers[0],
    [project.layers, activeLayerId]
  );

  const handleApply = () => {
    lastUsedSourceColor = sourceColor;
    lastUsedTargetColor = targetColor;
    lastUsedTolerance = tolerance;
    onReplace(sourceColor, targetColor, tolerance);
  };

  // Live Preview Rendering Effect
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const srcRgb = hexToRgb(sourceColor);
    const tgtRgb = hexToRgb(targetColor);
    const srcHsl = rgbToHsl(srcRgb.r, srcRgb.g, srcRgb.b);
    const tgtHsl = rgbToHsl(tgtRgb.r, tgtRgb.g, tgtRgb.b);
    
    const dH = tgtHsl.h - srcHsl.h;
    const dS = tgtHsl.s - srcHsl.s;
    const dL = tgtHsl.l - srcHsl.l;

    const maxDist = Math.sqrt(255 ** 2 * 3);
    const thresholdSq = ((tolerance / 100) * maxDist) ** 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    activeLayer.pixels.forEach((p, i) => {
      if (!p) return;
      
      const x = i % project.width;
      const y = (i / project.width) | 0;
      
      const pRgb = hexToRgb(p);
      const distSq = getSquaredDistance(srcRgb, pRgb);
      
      if (distSq <= thresholdSq) {
        const pHsl = rgbToHsl(pRgb.r, pRgb.g, pRgb.b);
        let newH = (pHsl.h + dH) % 360;
        if (newH < 0) newH += 360;
        const newS = Math.max(0, Math.min(100, pHsl.s + dS));
        const newL = Math.max(0, Math.min(100, pHsl.l + dL));
        ctx.fillStyle = rgbToHex(hslToRgb(newH, newS, newL));
      } else {
        ctx.fillStyle = p;
      }
      ctx.fillRect(x, y, 1, 1);
    });
  }, [sourceColor, targetColor, tolerance, activeLayer, project.width]);

  // Calculate preview gradient steps (Dark to Light)
  const previewSteps = useMemo(() => {
    const srcRgb = hexToRgb(sourceColor);
    const tgtRgb = hexToRgb(targetColor);
    const srcHsl = rgbToHsl(srcRgb.r, srcRgb.g, srcRgb.b);
    const tgtHsl = rgbToHsl(tgtRgb.r, tgtRgb.g, tgtRgb.b);

    const dH = tgtHsl.h - srcHsl.h;
    const dS = tgtHsl.s - srcHsl.s;
    const dL = tgtHsl.l - srcHsl.l;

    const lightnessLevels = [25, 40, 50, 65, 80];

    return lightnessLevels.map(l => {
      const beforeHsl = { ...srcHsl, l };
      const beforeHex = rgbToHex(hslToRgb(beforeHsl.h, beforeHsl.s, beforeHsl.l));
      let newH = (beforeHsl.h + dH) % 360;
      if (newH < 0) newH += 360;
      const newS = Math.max(0, Math.min(100, beforeHsl.s + dS));
      const newL = Math.max(0, Math.min(100, beforeHsl.l + dL));
      const afterHex = rgbToHex(hslToRgb(newH, newS, newL));
      return { before: beforeHex, after: afterHex };
    });
  }, [sourceColor, targetColor]);

  const footer = (
    <div className="flex gap-3">
      <Button label="キャンセル" onClick={onClose} className="flex-1" />
      <Button label="置換を実行" iconLeft="check" onClick={handleApply} variant="primary" size="lg" className="flex-[2]" />
    </div>
  );

  return (
    <Modal isOpen={true} onClose={onClose} title="一括色置換" footer={footer} maxWidth="lg">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <span className="text-xs font-bold text-neutral-500 uppercase tracking-widest ml-1">Live Preview</span>
          <div 
            className="relative bg-neutral-900 rounded-2xl border border-neutral-700 flex items-center justify-center p-6 h-[240px] w-full overflow-hidden shadow-inner"
            style={{
              backgroundImage: 'linear-gradient(45deg, #1a1a1a 25%, transparent 25%), linear-gradient(-45deg, #1a1a1a 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1a1a1a 75%), linear-gradient(-45deg, transparent 75%, #1a1a1a 75%)',
              backgroundSize: '16px 16px',
              backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
              backgroundColor: '#262626'
            }}
          >
            <canvas
              ref={previewCanvasRef}
              width={project.width}
              height={project.height}
              className="image-render-pixel shadow-2xl border border-black/50"
              style={{ 
                width: 'auto',
                height: '100%',
                maxWidth: '100%',
                maxHeight: '100%',
                aspectRatio: `${project.width} / ${project.height}`
              }}
            />
          </div>
        </div>

        {/* Shading/Comparison Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-3 bg-neutral-900/50 p-4 rounded-2xl border border-neutral-700/50">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">階調変化の目安</span>
            <div className="flex flex-col gap-2">
              <div className="flex gap-1 h-6 w-full rounded-md overflow-hidden border border-neutral-800">
                {previewSteps.map((step, i) => (
                  <div key={`pre-src-${i}`} className="flex-1" style={{ backgroundColor: step.before }} />
                ))}
              </div>
              <div className="flex gap-1 h-6 w-full rounded-md overflow-hidden border border-neutral-800">
                {previewSteps.map((step, i) => (
                  <div key={`pre-tgt-${i}`} className="flex-1" style={{ backgroundColor: step.after }} />
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-center px-1">
              <span className="text-sm font-semibold text-neutral-300">色の許容範囲</span>
              <span className="text-sm font-mono text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded">{tolerance}%</span>
            </div>
            <input type="range" min="0" max="100" value={tolerance} onChange={(e) => setTolerance(parseInt(e.target.value))} className="w-full h-2 bg-neutral-700 rounded-lg appearance-none cursor-pointer accent-blue-500" />
            <div className="flex justify-between text-[10px] text-neutral-500 font-bold uppercase"><span>完全一致</span><span>広範囲</span></div>
          </div>
        </div>

        {/* Color Selection Area */}
        <div className="flex items-center justify-center gap-8 py-2">
          <div className="flex flex-col items-center gap-2">
            <span className="text-[10px] font-bold text-neutral-500 uppercase">置換元</span>
            <ColorPicker color={sourceColor} onChange={setSourceColor} size="lg" popoverPlacement="bottom" />
            <span className="text-[10px] font-mono text-neutral-400">{sourceColor}</span>
          </div>
          <div className="text-neutral-600 self-center pt-4">
            <Icon name="down" className="-rotate-90" size={24} />
          </div>
          <div className="flex flex-col items-center gap-2">
            <span className="text-[10px] font-bold text-neutral-500 uppercase">置換先</span>
            <ColorPicker color={targetColor} onChange={setTargetColor} size="lg" popoverPlacement="bottom" />
            <span className="text-[10px] font-mono text-neutral-400">{targetColor}</span>
          </div>
        </div>

        <ColorPalette 
          label="現在のレイヤーから色を選択" 
          colors={layerPalette} 
          onColorSelect={setSourceColor} 
          columns={8} 
          size="md" 
        />
      </div>
    </Modal>
  );
};
