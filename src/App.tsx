import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { Tool, Layer, Project } from './types';
import { Topbar } from './components/Topbar';
import { Toolbar } from './components/Toolbar';
import { Canvas } from './components/Canvas';
import { LayerManager } from './components/LayerManager';

const DEFAULT_WIDTH = 32;
const DEFAULT_HEIGHT = 32;

const createNewLayer = (id: string, name: string, width: number, height: number): Layer => ({
  id,
  name,
  visible: true,
  pixels: Array(width * height).fill(null),
});

export default function App() {
  const [project, setProject] = useLocalStorage<Project>('dot-pix-project', {
    width: DEFAULT_WIDTH,
    height: DEFAULT_HEIGHT,
    layers: [createNewLayer('1', 'Layer 1', DEFAULT_WIDTH, DEFAULT_HEIGHT)],
  });

  const [history, setHistory] = useState<Layer[][]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const saveToHistory = useCallback((layers: Layer[]) => {
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(JSON.parse(JSON.stringify(layers)));
      if (newHistory.length > 20) newHistory.shift();
      return newHistory;
    });
    setHistoryIndex(prev => Math.min(prev + 1, 19));
  }, [historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const prevLayers = history[historyIndex - 1];
      setProject(prev => ({ ...prev, layers: JSON.parse(JSON.stringify(prevLayers)) }));
      setHistoryIndex(historyIndex - 1);
    }
  }, [history, historyIndex, setProject]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextLayers = history[historyIndex + 1];
      setProject(prev => ({ ...prev, layers: JSON.parse(JSON.stringify(nextLayers)) }));
      setHistoryIndex(historyIndex + 1);
    }
  }, [history, historyIndex, setProject]);

  // Initialize history
  useEffect(() => {
    if (historyIndex === -1 && project.layers.length > 0) {
      setHistory([JSON.parse(JSON.stringify(project.layers))]);
      setHistoryIndex(0);
    }
  }, [project.layers, historyIndex]);

  const [activeLayerId, setActiveLayerId] = useState<string>(project.layers[0].id);
  const [currentColor, setCurrentColor] = useState('#000000');
  const [currentTool, setCurrentTool] = useState<Tool>('pencil');
  const [zoom, setZoom] = useState(15);
  const [showGrid, setShowGrid] = useState(true);

  const resizeProject = (newSize: number) => {
    const oldSize = project.width;
    if (newSize === oldSize) return;

    const scale = newSize / oldSize;
    const newLayers = project.layers.map(layer => {
      const newPixels = Array(newSize * newSize).fill(null);
      for (let y = 0; y < newSize; y++) {
        for (let x = 0; x < newSize; x++) {
          const oldX = Math.floor(x / scale);
          const oldY = Math.floor(y / scale);
          if (oldX < oldSize && oldY < oldSize) {
            newPixels[y * newSize + x] = layer.pixels[oldY * oldSize + oldX];
          }
        }
      }
      return { ...layer, pixels: newPixels };
    });

    const newProject: Project = { width: newSize, height: newSize, layers: newLayers };
    setProject(newProject);
    saveToHistory(newLayers);
    
    if (newSize === 16) setZoom(25);
    else if (newSize === 32) setZoom(15);
    else if (newSize === 64) setZoom(8);
    else if (newSize === 128) setZoom(4);
  };

  const resetProject = () => {
    if (!window.confirm('キャンバスの内容をすべてリセットしますか？')) return;
    const newLayers = project.layers.map(layer => ({
      ...layer,
      pixels: Array(project.width * project.height).fill(null)
    }));
    setProject(prev => ({ ...prev, layers: newLayers }));
    saveToHistory(newLayers);
  };

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  const activeLayer = project.layers.find(l => l.id === activeLayerId) || project.layers[0];

  const updatePixel = (index: number, color: string | null) => {
    setProject(prev => {
      const newLayers = prev.layers.map(layer => {
        if (layer.id === activeLayerId) {
          if (layer.pixels[index] === color) return layer;
          const newPixels = [...layer.pixels];
          newPixels[index] = color;
          return { ...layer, pixels: newPixels };
        }
        return layer;
      });
      return { ...prev, layers: newLayers };
    });
  };

  const floodFill = (index: number, targetColor: string | null, replacementColor: string | null) => {
    if (targetColor === replacementColor) return;
    
    setProject(prev => {
      const layer = prev.layers.find(l => l.id === activeLayerId);
      if (!layer) return prev;
      
      const newPixels = [...layer.pixels];
      const stack = [index];
      const w = prev.width;
      const h = prev.height;
      
      while (stack.length > 0) {
        const i = stack.pop()!;
        if (newPixels[i] === targetColor) {
          newPixels[i] = replacementColor;
          
          const x = i % w;
          const y = Math.floor(i / w);
          
          if (x > 0) stack.push(i - 1);
          if (x < w - 1) stack.push(i + 1);
          if (y > 0) stack.push(i - w);
          if (y < h - 1) stack.push(i + w);
        }
      }
      
      const newLayers = prev.layers.map(l => l.id === activeLayerId ? { ...l, pixels: newPixels } : l);
      saveToHistory(newLayers);
      return { ...prev, layers: newLayers };
    });
  };

  const handleCanvasAction = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = Math.floor((clientX - rect.left) / zoom);
    const y = Math.floor((clientY - rect.top) / zoom);

    if (x >= 0 && x < project.width && y >= 0 && y < project.height) {
      const index = y * project.width + x;
      
      if (currentTool === 'pencil') {
        updatePixel(index, currentColor);
      } else if (currentTool === 'eraser') {
        updatePixel(index, null);
      } else if (currentTool === 'fill') {
        floodFill(index, activeLayer.pixels[index], currentColor);
      }
    }
  };

  const onMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDrawing.current = true;
    handleCanvasAction(e);
  };

  const onMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDrawing.current && (currentTool === 'pencil' || currentTool === 'eraser')) {
      handleCanvasAction(e);
    }
  };

  const onMouseUp = () => {
    if (isDrawing.current) {
      saveToHistory(project.layers);
    }
    isDrawing.current = false;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    [...project.layers].reverse().forEach(layer => {
      if (!layer.visible) return;
      layer.pixels.forEach((color, i) => {
        if (color) {
          const x = i % project.width;
          const y = Math.floor(i / project.width);
          ctx.fillStyle = color;
          ctx.fillRect(x, y, 1, 1);
        }
      });
    });
  }, [project, zoom]);

  const addLayer = () => {
    const id = Math.random().toString(36).substr(2, 9);
    const newLayer = createNewLayer(id, `Layer ${project.layers.length + 1}`, project.width, project.height);
    const newLayers = [newLayer, ...project.layers];
    setProject(prev => ({ ...prev, layers: newLayers }));
    setActiveLayerId(id);
    saveToHistory(newLayers);
  };

  const deleteLayer = (id: string) => {
    if (project.layers.length <= 1) return;
    const newLayers = project.layers.filter(l => l.id !== id);
    setProject(prev => ({ ...prev, layers: newLayers }));
    if (activeLayerId === id) {
      setActiveLayerId(newLayers[0].id);
    }
    saveToHistory(newLayers);
  };

  const toggleVisibility = (id: string) => {
    setProject(prev => ({
      ...prev,
      layers: prev.layers.map(l => l.id === id ? { ...l, visible: !l.visible } : l)
    }));
  };

  const moveLayer = (index: number, direction: 'up' | 'down') => {
    const newLayers = [...project.layers];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newLayers.length) return;
    [newLayers[index], newLayers[targetIndex]] = [newLayers[targetIndex], newLayers[index]];
    setProject(prev => ({ ...prev, layers: newLayers }));
    saveToHistory(newLayers);
  };

  const exportPNG = () => {
    const canvas = document.createElement('canvas');
    canvas.width = project.width;
    canvas.height = project.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    [...project.layers].reverse().forEach(layer => {
      if (!layer.visible) return;
      layer.pixels.forEach((color, i) => {
        if (color) {
          const x = i % project.width;
          const y = Math.floor(i / project.width);
          ctx.fillStyle = color;
          ctx.fillRect(x, y, 1, 1);
        }
      });
    });

    const link = document.createElement('a');
    link.download = 'pixel-art.png';
    link.href = canvas.toDataURL();
    link.click();
  };

  return (
    <div className="flex flex-col h-screen bg-neutral-900 text-white font-sans overflow-hidden">
      <Topbar 
        gridSize={project.width}
        onResize={resizeProject}
        onUndo={undo}
        onRedo={redo}
        undoDisabled={historyIndex <= 0}
        redoDisabled={historyIndex >= history.length - 1}
        onReset={resetProject}
        zoom={zoom}
        onZoomChange={setZoom}
        onExport={exportPNG}
      />

      <div className="flex flex-1 overflow-hidden">
        <Toolbar 
          currentTool={currentTool}
          onToolChange={setCurrentTool}
          currentColor={currentColor}
          onColorChange={setCurrentColor}
        />

        <Canvas 
          width={project.width}
          height={project.height}
          zoom={zoom}
          showGrid={showGrid}
          onGridToggle={setShowGrid}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          canvasRef={canvasRef}
        />

        <LayerManager 
          layers={project.layers}
          activeLayerId={activeLayerId}
          onSetActiveLayer={setActiveLayerId}
          onAddLayer={addLayer}
          onDeleteLayer={deleteLayer}
          onToggleVisibility={toggleVisibility}
          onMoveLayer={moveLayer}
        />
      </div>

      <style>{`
        .image-render-pixel {
          image-rendering: pixelated;
          image-rendering: crisp-edges;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #171717;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #404040;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #525252;
        }
      `}</style>
    </div>
  );
}
