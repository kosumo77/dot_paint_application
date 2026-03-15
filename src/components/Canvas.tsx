import React from 'react';

interface CanvasProps {
  width: number;
  height: number;
  zoom: number;
  showGrid: boolean;
  onGridToggle: (show: boolean) => void;
  onMouseDown: (e: React.MouseEvent<HTMLCanvasElement>) => void;
  onMouseMove: (e: React.MouseEvent<HTMLCanvasElement>) => void;
  onMouseUp: () => void;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

export const Canvas: React.FC<CanvasProps> = ({
  width,
  height,
  zoom,
  showGrid,
  onGridToggle,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  canvasRef,
}) => {
  return (
    <main className="flex-1 overflow-auto bg-neutral-950 flex items-center justify-center p-12 relative custom-scrollbar">
      <div 
        className="relative shadow-2xl"
        style={{ 
          width: width * zoom, 
          height: height * zoom,
          backgroundImage: 'linear-gradient(45deg, #f0f0f0 25%, transparent 25%), linear-gradient(-45deg, #f0f0f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f0f0f0 75%), linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)',
          backgroundSize: `${zoom * 2}px ${zoom * 2}px`,
          backgroundPosition: `0 0, 0 ${zoom}px, ${zoom}px -${zoom}px, -${zoom}px 0px`,
          backgroundColor: '#ffffff'
        }}
      >
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
          className="absolute inset-0 image-render-pixel cursor-crosshair"
          style={{ width: '100%', height: '100%' }}
        />
        {showGrid && (
          <div 
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundSize: `${zoom}px ${zoom}px`,
              backgroundImage: 'linear-gradient(to right, #ffffff10 1px, transparent 1px), linear-gradient(to bottom, #ffffff10 1px, transparent 1px)',
            }}
          />
        )}
      </div>
      
      <div className="absolute bottom-6 right-6 flex items-center gap-4 bg-neutral-800/80 backdrop-blur-md px-4 py-2 rounded-full border border-neutral-700 text-xs text-neutral-400">
        <span>{width} x {height} px</span>
        <div className="w-px h-3 bg-neutral-600" />
        <label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
          <input 
            type="checkbox" 
            checked={showGrid} 
            onChange={(e) => onGridToggle(e.target.checked)} 
            className="rounded bg-neutral-700 border-neutral-600 cursor-pointer" 
          />
          Grid
        </label>
      </div>
    </main>
  );
};
