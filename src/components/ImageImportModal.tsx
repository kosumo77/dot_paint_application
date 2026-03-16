import React, { useState, useRef } from 'react';
import { Icon } from './Icon';
import { hexToRgb, rgbToHex, getSquaredDistance, type RGB } from '../utils/colorUtils';

interface ImageImportModalProps {
  onClose: () => void;
  onImport: (pixels: (string | null)[]) => void;
  gridWidth: number;
  gridHeight: number;
}

export const ImageImportModal: React.FC<ImageImportModalProps> = ({
  onClose,
  onImport,
  gridWidth,
  gridHeight,
}) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [importSize, setImportSize] = useState<number>(gridWidth);
  const [maxColors, setMaxColors] = useState<number | null>(32);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setSelectedImage(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const quantizeColors = (pixels: (string | null)[], limit: number): (string | null)[] => {
    const validRgbPixels: RGB[] = [];
    pixels.forEach(p => { if (p) validRgbPixels.push(hexToRgb(p)); });
    if (validRgbPixels.length === 0) return pixels;

    let boxes: RGB[][] = [validRgbPixels];
    while (boxes.length < limit) {
      let splitIndex = -1, maxPixels = -1;
      for (let i = 0; i < boxes.length; i++) {
        if (boxes[i].length > 1 && boxes[i].length > maxPixels) {
          maxPixels = boxes[i].length;
          splitIndex = i;
        }
      }
      if (splitIndex === -1) break;
      const box = boxes.splice(splitIndex, 1)[0];
      let minR = 255, maxR = 0, minG = 255, maxG = 0, minB = 255, maxB = 0;
      box.forEach(p => {
        minR = Math.min(minR, p.r); maxR = Math.max(maxR, p.r);
        minG = Math.min(minG, p.g); maxG = Math.max(maxG, p.g);
        minB = Math.min(minB, p.b); maxB = Math.max(maxB, p.b);
      });
      const rangeR = maxR - minR, rangeG = maxG - minG, rangeB = maxB - minB;
      const channel: keyof RGB = rangeR >= rangeG && rangeR >= rangeB ? 'r' : (rangeG >= rangeB ? 'g' : 'b');
      box.sort((a, b) => a[channel] - b[channel]);
      const median = Math.floor(box.length / 2);
      boxes.push(box.slice(0, median));
      boxes.push(box.slice(median));
    }

    const palette = boxes.map(box => {
      if (box.length === 0) return { r: 0, g: 0, b: 0 };
      const sum = box.reduce((acc, curr) => ({ r: acc.r + curr.r, g: acc.g + curr.g, b: acc.b + curr.b }), { r: 0, g: 0, b: 0 });
      return { r: Math.round(sum.r / box.length), g: Math.round(sum.g / box.length), b: Math.round(sum.b / box.length) };
    });

    const finalPaletteHex = palette.map(rgbToHex);
    const colorCache = new Map<string, string>();

    return pixels.map(p => {
      if (!p) return null;
      if (colorCache.has(p)) return colorCache.get(p)!;
      const rgb = hexToRgb(p);
      let minDist = Infinity, bestHex = finalPaletteHex[0];
      palette.forEach((pColor, idx) => {
        const dist = getSquaredDistance(rgb, pColor);
        if (dist < minDist) { minDist = dist; bestHex = finalPaletteHex[idx]; }
      });
      colorCache.set(p, bestHex);
      return bestHex;
    });
  };

  const convertToPixelArt = () => {
    if (!selectedImage) return;
    setIsProcessing(true);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      canvas.width = img.width; canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      let sampledPixels: (string | null)[] = [];
      const cellW = canvas.width / importSize, cellH = canvas.height / importSize;

      for (let y = 0; y < importSize; y++) {
        for (let x = 0; x < importSize; x++) {
          let r = 0, g = 0, b = 0, a = 0, count = 0;
          const startX = (x * cellW) | 0, endX = ((x + 1) * cellW) | 0;
          const startY = (y * cellH) | 0, endY = ((y + 1) * cellH) | 0;
          for (let py = startY; py < endY; py++) {
            for (let px = startX; px < endX; px++) {
              const idx = (py * canvas.width + px) * 4;
              r += data[idx]; g += data[idx + 1]; b += data[idx + 2]; a += data[idx + 3]; count++;
            }
          }
          if (count > 0 && (a / count) >= 128) {
            sampledPixels.push(rgbToHex({ r: (r / count) | 0, g: (g / count) | 0, b: (b / count) | 0 }));
          } else { sampledPixels.push(null); }
        }
      }

      if (maxColors) sampledPixels = quantizeColors(sampledPixels, maxColors);
      const finalPixels: (string | null)[] = [];
      const scaleX = importSize / gridWidth, scaleY = importSize / gridHeight;
      for (let y = 0; y < gridHeight; y++) {
        for (let x = 0; x < gridWidth; x++) {
          finalPixels.push(sampledPixels[((y * scaleY) | 0) * importSize + ((x * scaleX) | 0)]);
        }
      }
      onImport(finalPixels); setIsProcessing(false); onClose();
    };
    img.src = selectedImage;
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-neutral-800 border border-neutral-700 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-neutral-700 flex items-center justify-between bg-neutral-800/50">
          <h2 className="text-lg font-bold">画像を読み込んで変換</h2>
          <button onClick={onClose} className="p-1 hover:bg-neutral-700 rounded-lg transition-colors"><Icon name="close" size={20} /></button>
        </div>
        <div className="p-6 overflow-auto flex flex-col items-center gap-6">
          {!selectedImage ? (
            <div onClick={() => fileInputRef.current?.click()} className="w-full aspect-video border-2 border-dashed border-neutral-600 rounded-xl flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-blue-500 hover:bg-blue-500/5 transition-all group">
              <div className="p-4 bg-neutral-700 rounded-full group-hover:bg-blue-600/20 group-hover:text-blue-400 transition-colors"><Icon name="upload" size={32} /></div>
              <p className="text-neutral-400 text-sm">画像ファイルを選択</p>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            </div>
          ) : (
            <div className="w-full flex flex-col gap-6">
              <div className="relative aspect-auto max-h-40 overflow-hidden rounded-xl border border-neutral-700 bg-neutral-900 shadow-inner">
                <img src={selectedImage} alt="Preview" className="w-full h-full object-contain" />
              </div>
              <div className="space-y-4">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-neutral-400"><Icon name="grid" size={16} /><span>変換解像度を選択</span></div>
                  <div className="grid grid-cols-4 gap-2">
                    {[16, 32, 64, 128].map(size => (
                      <button key={size} onClick={() => setImportSize(size)} className={`py-2 rounded-lg text-sm font-bold border transition-all ${importSize === size ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/20' : 'bg-neutral-700 border-neutral-600 text-neutral-400 hover:bg-neutral-600'}`}>{size}x{size}</button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-neutral-400"><Icon name="layers" size={16} /><span>使用色数を制限 (Median Cut)</span></div>
                  <div className="grid grid-cols-5 gap-2">
                    {[null, 8, 16, 32, 64].map(limit => (
                      <button key={limit === null ? 'none' : limit} onClick={() => setMaxColors(limit)} className={`py-2 rounded-lg text-xs font-bold border transition-all ${maxColors === limit ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/20' : 'bg-neutral-700 border-neutral-600 text-neutral-400 hover:bg-neutral-600'}`}>{limit === null ? '制限なし' : `${limit}色`}</button>
                    ))}
                  </div>
                </div>
              </div>
              <button onClick={() => setSelectedImage(null)} className="text-xs text-neutral-500 hover:text-neutral-300 underline underline-offset-4 transition-colors w-fit mx-auto">別の画像を選ぶ</button>
            </div>
          )}
          <div className="bg-blue-900/20 border border-blue-500/30 p-4 rounded-xl flex gap-3">
            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0" />
            <p className="text-xs text-blue-200 leading-relaxed">画像を <strong>{importSize}x{importSize}</strong> 密度で解析し、{maxColors ? <strong>Median Cut ({maxColors}色)</strong> : '制限なし'} で <strong>{gridWidth}x{gridHeight}</strong> キャンバスに取り込みます。</p>
          </div>
        </div>
        <div className="p-4 bg-neutral-800/50 border-t border-neutral-700 flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 px-4 bg-neutral-700 hover:bg-neutral-600 rounded-xl font-bold transition-colors">キャンセル</button>
          <button disabled={!selectedImage || isProcessing} onClick={convertToPixelArt} className="flex-[2] py-2.5 px-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-900/20">
            {isProcessing ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Icon name="check" size={20} />変換して取り込む</>}
          </button>
        </div>
      </div>
    </div>
  );
};
