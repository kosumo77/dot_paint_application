import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useStore } from './store/useStore';
import { useDrawingTools } from './hooks/useDrawingTools';
import { useColorTransformation } from './hooks/useColorTransformation';
import { Topbar } from './components/layout/Topbar';
import { Toolbar } from './components/layout/Toolbar';
import { CanvasContainer } from './components/layout/CanvasContainer';
import { LayerManager } from './components/layers/LayerManager';
import { ImageImportModal } from './components/modals/ImageImportModal';
import { ColorReplaceModal } from './components/modals/ColorReplaceModal';
import { GridSizeSelector } from './components/topbar/GridSizeSelector';
import { ProjectActions } from './components/topbar/ProjectActions';
import { HistoryControls } from './components/topbar/HistoryControls';
import { ZoomControl } from './components/topbar/ZoomControl';
import { ToolGroup } from './components/toolbar/ToolGroup';
import { ColorSection } from './components/toolbar/ColorSection';
import { PixelCanvas } from './components/canvas/PixelCanvas';
import { GridOverlay } from './components/canvas/GridOverlay';
import { CanvasStatusBar } from './components/canvas/CanvasStatusBar';

export default function App() {
  const {
    project, setProject, activeLayerId, setActiveLayerId,
    zoom, setZoom, showGrid, setShowGrid,
    currentTool, setCurrentTool, currentColor,
    brushSize, setBrushSize,
    undo, redo, canUndo, canRedo,
    updateLayers, addLayer, deleteLayer, toggleLayerVisibility, moveLayer,
    resizeProject, resetProject, initStore, saveToHistory,
  } = useStore();
  const [showImportModal, setShowImportModal] = useState(false);
  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const {
    colorHistory, activeLayer, activeLayerColors,
    handleColorPreview, handleColorSelect, executeTool,
  } = useDrawingTools();
  const { replaceColors } = useColorTransformation(project, activeLayerId, updateLayers);
  const isDrawing = useRef(false);
  const activePixelsRef = useRef<(string | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafId = useRef<number>(0);

  useEffect(() => {
    void initStore();
  }, [initStore]);

  useEffect(() => {
    activePixelsRef.current = [...activeLayer.pixels];
  }, [activeLayer.id, activeLayer.pixels]);

  const onMouseUp = useCallback(() => {
    if (!isDrawing.current) return;
    isDrawing.current = false;
    setProject(prev => {
      const newLayers = prev.layers.map(l =>
        l.id === activeLayerId ? { ...l, pixels: [...activePixelsRef.current] } : l
      );
      saveToHistory(newLayers);
      return { ...prev, layers: newLayers };
    });
  }, [activeLayerId, setProject, saveToHistory]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        redo();
      }
    };
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('contextmenu', handleContextMenu);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('contextmenu', handleContextMenu);
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [undo, redo, onMouseUp]);

  const drawOnCanvas = useCallback((index: number) => {
    if (!containerRef.current) return;
    const canvas = containerRef.current.querySelector(`canvas[data-layer-id="${activeLayerId}"]`) as HTMLCanvasElement | null;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = project.width;
    const h = project.height;
    const x = index % w;
    const y = (index / w) | 0;
    const color = currentTool === 'eraser' ? null : currentColor;
    const size = currentTool === 'brush' ? brushSize : 1;
    const offset = Math.floor(size / 2);
    for (let dy = 0; dy < size; dy++) {
      for (let dx = 0; dx < size; dx++) {
        const px = x + dx - offset;
        const py = y + dy - offset;
        if (px >= 0 && px < w && py >= 0 && py < h) {
          const i = py * w + px;
          activePixelsRef.current[i] = color;
          if (color) {
            ctx.fillStyle = color;
            ctx.fillRect(px, py, 1, 1);
          } else {
            ctx.clearRect(px, py, 1, 1);
          }
        }
      }
    }
  }, [activeLayerId, currentColor, currentTool, brushSize, project.width, project.height]);

  const handleCanvasAction = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const x = ((clientX - rect.left) / zoom) | 0;
    const y = ((clientY - rect.top) / zoom) | 0;
    if (x < 0 || x >= project.width || y < 0 || y >= project.height) return;
    const index = y * project.width + x;
    if (currentTool === 'fill' || currentTool === 'eyedropper') {
      executeTool(index);
      return;
    }
    if (rafId.current) cancelAnimationFrame(rafId.current);
    rafId.current = requestAnimationFrame(() => drawOnCanvas(index));
  }, [project.width, project.height, zoom, currentTool, executeTool, drawOnCanvas]);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    if (currentTool !== 'fill' && currentTool !== 'eyedropper') {
      isDrawing.current = true;
    }
    handleCanvasAction(e);
  }, [currentTool, handleCanvasAction]);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDrawing.current) handleCanvasAction(e);
  }, [handleCanvasAction]);

  const handleImportImage = useCallback((pixels: (string | null)[]) => {
    addLayer('Imported Layer', pixels);
  }, [addLayer]);

  const handleExport = useCallback(() => {
    const canvas = document.createElement('canvas');
    canvas.width = project.width;
    canvas.height = project.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    [...project.layers].reverse().forEach(layer => {
      if (!layer.visible) return;
      layer.pixels.forEach((color, i) => {
        if (!color) return;
        const x = i % project.width;
        const y = (i / project.width) | 0;
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
      });
    });
    const link = document.createElement('a');
    link.download = 'pixel-art.png';
    link.href = canvas.toDataURL();
    link.click();
  }, [project]);

  return (
    <div className="flex flex-col h-screen bg-neutral-900 text-white font-sans overflow-hidden text-sm lg:text-base">
      <Topbar>
        <GridSizeSelector currentSize={project.width} onResize={resizeProject} />
        <div className="h-6 w-px bg-neutral-700 mx-1" />
        <ProjectActions
          onExport={handleExport}
          onImportImageClick={() => setShowImportModal(true)}
          onReplaceColorsClick={() => setShowReplaceModal(true)}
          onReset={resetProject}
        />
        <div className="h-6 w-px bg-neutral-700 mx-1" />
        <HistoryControls onUndo={undo} onRedo={redo} undoDisabled={!canUndo()} redoDisabled={!canRedo()} />
        <ZoomControl zoom={zoom} onZoomChange={setZoom} />
      </Topbar>
      <div className="flex flex-1 overflow-hidden">
        <Toolbar>
          <ToolGroup
            currentTool={currentTool}
            onToolChange={setCurrentTool}
            brushSize={brushSize}
            onBrushSizeChange={setBrushSize}
          />
          <div className="w-10 h-px bg-neutral-700 shrink-0" />
          <ColorSection
            currentColor={currentColor}
            onColorPreview={handleColorPreview}
            onColorSelect={handleColorSelect}
            colorHistory={colorHistory}
            layerPalette={activeLayerColors}
          />
        </Toolbar>
        <CanvasContainer>
          <div className="relative shadow-2xl border border-neutral-800 bg-transparent flex items-center justify-center box-content">
            <div
              ref={containerRef}
              className="relative"
              style={{ width: project.width * zoom, height: project.height * zoom }}
              onMouseDown={onMouseDown}
              onMouseMove={onMouseMove}
            >
              {[...project.layers].reverse().map(layer => (
                <PixelCanvas
                  key={layer.id}
                  width={project.width}
                  height={project.height}
                  zoom={zoom}
                  layer={layer}
                />
              ))}
              <GridOverlay width={project.width} height={project.height} zoom={zoom} visible={showGrid} />
            </div>
          </div>
          <CanvasStatusBar width={project.width} height={project.height} showGrid={showGrid} onGridToggle={setShowGrid} />
        </CanvasContainer>
        <LayerManager
          layers={project.layers}
          activeLayerId={activeLayerId}
          onSetActiveLayer={setActiveLayerId}
          onAddLayer={() => addLayer()}
          onDeleteLayer={deleteLayer}
          onToggleVisibility={toggleLayerVisibility}
          onMoveLayer={moveLayer}
        />
      </div>
      {showImportModal && (
        <ImageImportModal
          onClose={() => setShowImportModal(false)}
          onImport={handleImportImage}
          gridWidth={project.width}
          gridHeight={project.height}
        />
      )}
      {showReplaceModal && (
        <ColorReplaceModal
          onClose={() => setShowReplaceModal(false)}
          onReplace={(src, tgt, tol) => {
            replaceColors(src, tgt, tol);
            setShowReplaceModal(false);
          }}
          currentSelectedColor={currentColor}
          layerPalette={activeLayerColors}
          project={project}
          activeLayerId={activeLayerId}
        />
      )}
      <style>{`.image-render-pixel { image-rendering: pixelated; image-rendering: crisp-edges; } .custom-scrollbar::-webkit-scrollbar { width: 8px; height: 8px; } .custom-scrollbar::-webkit-scrollbar-track { background: #171717; } .custom-scrollbar::-webkit-scrollbar-thumb { background: #404040; border-radius: 4px; } .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #525252; }`}</style>
    </div>
  );
}
