import React, { useEffect, memo } from 'react';
import type { Layer } from '../../types';

interface PixelCanvasProps {
  width: number;
  height: number;
  zoom: number;
  layers: Layer[];
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  onMouseDown: (e: React.MouseEvent<HTMLCanvasElement>) => void;
  onMouseMove: (e: React.MouseEvent<HTMLCanvasElement>) => void;
}

export const PixelCanvas: React.FC<PixelCanvasProps> = memo(({
  width,
  height,
  zoom,
  layers,
  canvasRef,
  onMouseDown,
  onMouseMove,
}) => {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    const activeLayers = [...layers].reverse().filter(l => l.visible);
    
    for (const layer of activeLayers) {
      const pixels = layer.pixels;
      for (let i = 0; i < pixels.length; i++) {
        const color = pixels[i];
        if (color) {
          const x = i % width;
          const y = (i / width) | 0;
          ctx.fillStyle = color;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }, [layers, width, height, canvasRef]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      className="absolute inset-0 image-render-pixel cursor-crosshair"
      style={{ width: width * zoom, height: height * zoom }}
    />
  );
});

PixelCanvas.displayName = 'PixelCanvas';
