import React, { useEffect, useRef, memo } from 'react';
import type { Layer } from '../../types';

interface PixelCanvasProps {
  width: number;
  height: number;
  zoom: number;
  layer: Layer;
  isActive: boolean;
  // 外部からこのレイヤーのContextを操作できるようにRefを公開する場合などに備える
}

export const PixelCanvas: React.FC<PixelCanvasProps> = memo(({
  width,
  height,
  zoom,
  layer,
  isActive,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 初回描画とレイヤーデータ変更時の同期
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    if (!layer.visible) return;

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
  }, [layer.pixels, layer.visible, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      data-layer-id={layer.id}
      className={`absolute inset-0 image-render-pixel pointer-events-none ${isActive ? 'z-10' : 'z-0'}`}
      style={{ 
        width: width * zoom, 
        height: height * zoom,
        visibility: layer.visible ? 'visible' : 'hidden'
      }}
    />
  );
});

PixelCanvas.displayName = 'PixelCanvas';
