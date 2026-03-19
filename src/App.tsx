import React, { useState, useCallback, useRef, useEffect } from 'react';

// Hooks
import { useHistory } from './hooks/useHistory';
import { usePixelProject, createNewLayer } from './hooks/usePixelProject';
import { useDrawingTools } from './hooks/useDrawingTools';
import { useColorTransformation } from './hooks/useColorTransformation';

// Layout Components
import { Topbar } from './components/layout/Topbar';
import { Toolbar } from './components/layout/Toolbar';
import { CanvasContainer } from './components/layout/CanvasContainer';
import { LayerManager } from './components/layers/LayerManager';

// Modals
import { ImageImportModal } from './components/modals/ImageImportModal';
import { ColorReplaceModal } from './components/modals/ColorReplaceModal';

// Atomic Topbar Components
import { GridSizeSelector } from './components/topbar/GridSizeSelector';
import { ProjectActions } from './components/topbar/ProjectActions';
import { HistoryControls } from './components/topbar/HistoryControls';
import { ZoomControl } from './components/topbar/ZoomControl';

// Atomic Toolbar Components
import { ToolGroup } from './components/toolbar/ToolGroup';
import { ColorSection } from './components/toolbar/ColorSection';

// Atomic Canvas Components
import { PixelCanvas } from './components/canvas/PixelCanvas';
import { GridOverlay } from './components/canvas/GridOverlay';
import { CanvasStatusBar } from './components/canvas/CanvasStatusBar';

export default function App() {
  const { history, historyIndex, setHistoryIndex, saveToHistory, initHistory, canUndo, canRedo } = useHistory();
  const { project, setProject, updateLayers, resizeProject, resetProject } = usePixelProject(saveToHistory);
  
  const [activeLayerId, setActiveLayerId] = useState<string>(project.layers[0].id);
  const [zoom, setZoom] = useState(15);
  const [showGrid, setShowGrid] = useState(true);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showReplaceModal, setShowReplaceModal] = useState(false);

  const {
    currentColor, colorHistory, currentTool, setCurrentTool, brushSize, setBrushSize,
    activeLayer, activeLayerColors, handleColorPreview, handleColorSelect, executeTool
  } = useDrawingTools(project, activeLayerId, setProject, saveToHistory);

  const { replaceColors } = useColorTransformation(project, activeLayerId, updateLayers);

  // Performance Optimization Refs
  const isDrawing = useRef(false);
  const activePixelsRef = useRef<(string | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafId = useRef<number>(0);

  // Initialize history
  useEffect(() => {
    if (historyIndex === -1 && project.layers.length > 0) initHistory(project.layers);
  }, [project.layers, historyIndex, initHistory]);

  // Sync activePixelsRef with current layer when layer changes or drawing starts
  useEffect(() => {
    activePixelsRef.current = [...activeLayer.pixels];
  }, [activeLayer.id, activeLayer.pixels]);

  const undo = useCallback(() => {
    if (canUndo) {
      const prevLayers = history[historyIndex - 1];
      setProject(prev => ({ ...prev, layers: JSON.parse(JSON.stringify(prevLayers)) }));
      setHistoryIndex(historyIndex - 1);
    }
  }, [canUndo, history, historyIndex, setProject, setHistoryIndex]);

  const redo = useCallback(() => {
    if (canRedo) {
      const nextLayers = history[historyIndex + 1];
      setProject(prev => ({ ...prev, layers: JSON.parse(JSON.stringify(nextLayers)) }));
      setHistoryIndex(historyIndex + 1);
    }
  }, [canRedo, history, historyIndex, setProject, setHistoryIndex]);

  // Handle Global Mouse Up - SYNC TO REACT STATE HERE
  const onMouseUp = useCallback(() => {
    if (isDrawing.current) {
      // Final Sync: From Ref to State
      setProject(prev => {
        const newLayers = prev.layers.map(l => 
          l.id === activeLayerId ? { ...l, pixels: [...activePixelsRef.current] } : l
        );
        saveToHistory(newLayers);
        return { ...prev, layers: newLayers };
      });
      isDrawing.current = false;
    }
  }, [activeLayerId, setProject, saveToHistory]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { if (e.shiftKey) redo(); else undo(); }
      else if ((e.ctrlKey || e.metaKey) && e.key === 'y') redo();
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [undo, redo, onMouseUp]);

  // DIRECT DOM MANIPULATION DURING DRAWING
  const drawOnCanvas = useCallback((index: number) => {
    if (!containerRef.current) return;
    
    // Find the actual canvas element for the active layer
    const canvas = containerRef.current.querySelector(`canvas[data-layer-id="${activeLayerId}"]`) as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = project.width;
    const h = project.height;
    const x = index % w;
    const y = (index / w) | 0;

    const color = currentTool === 'eraser' ? null : currentColor;
    const size = currentTool === 'brush' ? brushSize : 1;

    // 1. Update Ref (Logical Data)
    const offset = Math.floor(size / 2);
    for (let dy = 0; dy < size; dy++) {
      for (let dx = 0; dx < size; dx++) {
        const px = x + dx - offset;
        const py = y + dy - offset;
        if (px >= 0 && px < w && py >= 0 && py < h) {
          const i = py * w + px;
          activePixelsRef.current[i] = color;
          
          // 2. Update DOM Directly (Visual)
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
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    const x = ((clientX - rect.left) / zoom) | 0;
    const y = ((clientY - rect.top) / zoom) | 0;

    if (x >= 0 && x < project.width && y >= 0 && y < project.height) {
      const index = y * project.width + x;
      
      // For tools like 'fill' or 'eyedropper', we still use React-based execution
      if (currentTool === 'fill' || currentTool === 'eyedropper') {
        executeTool(index);
      } else {
        // For 'pencil', 'brush', 'eraser', we use DIRECT DOM updates
        if (rafId.current) cancelAnimationFrame(rafId.current);
        rafId.current = requestAnimationFrame(() => {
          drawOnCanvas(index);
        });
      }
    }
  }, [project.width, project.height, zoom, currentTool, executeTool, drawOnCanvas]);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    isDrawing.current = true;
    handleCanvasAction(e);
  }, [handleCanvasAction]);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDrawing.current) {
      handleCanvasAction(e);
    }
  }, [handleCanvasAction]);

  const handleImportImage = useCallback((pixels: (string | null)[]) => {
    const id = Math.random().toString(36).substr(2, 9);
    updateLayers([{ id, name: `Imported Layer`, visible: true, pixels }, ...project.layers]);
    setActiveLayerId(id);
  }, [project.layers, updateLayers]);

  const handleExport = useCallback(() => {
    const canvas = document.createElement('canvas'); canvas.width = project.width; canvas.height = project.height;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    [...project.layers].reverse().forEach(layer => { if (!layer.visible) return; layer.pixels.forEach((color, i) => { if (color) { const x = i % project.width, y = (i / project.width) | 0; ctx.fillStyle = color; ctx.fillRect(x, y, 1, 1); } }); });
    const link = document.createElement('a'); link.download = 'pixel-art.png'; link.href = canvas.toDataURL(); link.click();
  }, [project]);

  return (
    <div className="flex flex-col h-screen bg-neutral-900 text-white font-sans overflow-hidden text-sm lg:text-base">
      <Topbar>
        <GridSizeSelector currentSize={project.width} onResize={(s) => resizeProject(s, (newS) => { if (newS === 16) setZoom(25); else if (newS === 32) setZoom(15); else if (newS === 64) setZoom(8); else if (newS === 128) setZoom(4); })} />
        <div className="h-6 w-px bg-neutral-700 mx-1" />
        <ProjectActions onExport={handleExport} onImportImageClick={() => setShowImportModal(true)} onReplaceColorsClick={() => setShowReplaceModal(true)} onReset={resetProject} />
        <div className="h-6 w-px bg-neutral-700 mx-1" />
        <HistoryControls onUndo={undo} onRedo={redo} undoDisabled={!canUndo} redoDisabled={!canRedo} />
        <ZoomControl zoom={zoom} onZoomChange={setZoom} />
      </Topbar>

      <div className="flex flex-1 overflow-hidden">
        <Toolbar>
          <ToolGroup currentTool={currentTool} onToolChange={setCurrentTool} brushSize={brushSize} onBrushSizeChange={setBrushSize} />
          <div className="w-10 h-px bg-neutral-700 shrink-0" />
          <ColorSection currentColor={currentColor} onColorPreview={handleColorPreview} onColorSelect={handleColorSelect} colorHistory={colorHistory} layerPalette={activeLayerColors} />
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
                  isActive={layer.id === activeLayerId}
                />
              ))}
              <GridOverlay width={project.width} height={project.height} zoom={zoom} visible={showGrid} />
            </div>
          </div>
          <CanvasStatusBar width={project.width} height={project.height} showGrid={showGrid} onGridToggle={setShowGrid} />
        </CanvasContainer>

        <LayerManager 
          layers={project.layers} activeLayerId={activeLayerId} onSetActiveLayer={setActiveLayerId} 
          onAddLayer={() => {
            if (project.layers.length >= 30) { alert('レイヤー数は最大30枚までです。'); return; }
            const id = Math.random().toString(36).substr(2, 9);
            updateLayers([createNewLayer(id, `Layer ${project.layers.length + 1}`, project.width, project.height), ...project.layers]);
            setActiveLayerId(id);
          }}
          onDeleteLayer={(id) => {
            if (project.layers.length <= 1) return;
            const newLayers = project.layers.filter(l => l.id !== id);
            updateLayers(newLayers);
            if (activeLayerId === id) setActiveLayerId(newLayers[0].id);
          }}
          onToggleVisibility={(id) => updateLayers(project.layers.map(l => l.id === id ? { ...l, visible: !l.visible } : l))}
          onMoveLayer={(idx, dir) => {
            const newLayers = [...project.layers];
            const targetIdx = dir === 'up' ? idx - 1 : idx + 1;
            if (targetIdx >= 0 && targetIdx < newLayers.length) {
              [newLayers[idx], newLayers[targetIdx]] = [newLayers[targetIdx], newLayers[idx]];
              updateLayers(newLayers);
            }
          }}
        />
      </div>

      {showImportModal && <ImageImportModal onClose={() => setShowImportModal(false)} onImport={handleImportImage} gridWidth={project.width} gridHeight={project.height} />}
      {showReplaceModal && <ColorReplaceModal onClose={() => setShowReplaceModal(false)} onReplace={(src, tgt, tol) => { replaceColors(src, tgt, tol); setShowReplaceModal(false); }} currentSelectedColor={currentColor} layerPalette={activeLayerColors} project={project} activeLayerId={activeLayerId} />}
      <style>{`.image-render-pixel { image-rendering: pixelated; image-rendering: crisp-edges; } .custom-scrollbar::-webkit-scrollbar { width: 8px; height: 8px; } .custom-scrollbar::-webkit-scrollbar-track { background: #171717; } .custom-scrollbar::-webkit-scrollbar-thumb { background: #404040; border-radius: 4px; } .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #525252; }`}</style>
    </div>
  );
}
