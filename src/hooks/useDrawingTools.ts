import { useState, useCallback, useMemo } from 'react';
import type { Tool, Layer, Project } from '../types';

export function useDrawingTools(
  project: Project,
  activeLayerId: string,
  setProject: React.Dispatch<React.SetStateAction<Project>>,
  saveToHistory: (layers: Layer[]) => void
) {
  const [currentColor, setCurrentColor] = useState('#000000');
  const [colorHistory, setColorHistory] = useState<string[]>(['#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#ffff00']);
  const [currentTool, setCurrentTool] = useState<Tool>('pencil');
  const [brushSize, setBrushSize] = useState(2);

  const activeLayer = useMemo(() => 
    project.layers.find(l => l.id === activeLayerId) || project.layers[0]
  , [project.layers, activeLayerId]);

  const activeLayerColors = useMemo(() => {
    const counts = new Map<string, number>();
    activeLayer.pixels.forEach(p => {
      if (p) counts.set(p, (counts.get(p) || 0) + 1);
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(entry => entry[0])
      .slice(0, 16);
  }, [activeLayer.pixels]);

  const handleColorPreview = useCallback((color: string) => {
    setCurrentColor(color);
  }, []);

  const handleColorSelect = useCallback((color: string) => {
    setCurrentColor(color);
    setColorHistory(prev => {
      const filtered = prev.filter(c => c !== color);
      return [color, ...filtered].slice(0, 12);
    });
  }, []);

  const updatePixel = useCallback((index: number, color: string | null, size: number = 1) => {
    setProject(prev => {
      const newLayers = prev.layers.map(layer => {
        if (layer.id === activeLayerId) {
          const newPixels = [...layer.pixels];
          const w = prev.width;
          const h = prev.height;
          const centerX = index % w;
          const centerY = (index / w) | 0;

          let changed = false;
          const offset = Math.floor(size / 2);
          for (let dy = 0; dy < size; dy++) {
            for (let dx = 0; dx < size; dx++) {
              const x = centerX + dx - offset;
              const y = centerY + dy - offset;
              if (x >= 0 && x < w && y >= 0 && y < h) {
                const i = y * w + x;
                if (newPixels[i] !== color) {
                  newPixels[i] = color;
                  changed = true;
                }
              }
            }
          }
          if (!changed) return layer;
          return { ...layer, pixels: newPixels };
        }
        return layer;
      });
      return { ...prev, layers: newLayers };
    });
  }, [activeLayerId, setProject]);

  const floodFill = useCallback((index: number, targetColor: string | null, replacementColor: string | null) => {
    if (targetColor === replacementColor) return;
    setProject(prev => {
      const layer = prev.layers.find(l => l.id === activeLayerId);
      if (!layer) return prev;
      const newPixels = [...layer.pixels];
      const stack = [index];
      const w = prev.width, h = prev.height;
      while (stack.length > 0) {
        const i = stack.pop()!;
        if (newPixels[i] === targetColor) {
          newPixels[i] = replacementColor;
          const x = i % w, y = (i / w) | 0;
          if (x > 0) stack.push(i - 1); if (x < w - 1) stack.push(i + 1); if (y > 0) stack.push(i - w); if (y < h - 1) stack.push(i + w);
        }
      }
      const newLayers = prev.layers.map(l => l.id === activeLayerId ? { ...l, pixels: newPixels } : l);
      saveToHistory(newLayers);
      return { ...prev, layers: newLayers };
    });
  }, [activeLayerId, setProject, saveToHistory]);

  const executeTool = useCallback((index: number) => {
    switch (currentTool) {
      case 'pencil':
        updatePixel(index, currentColor, 1);
        break;
      case 'brush':
        updatePixel(index, currentColor, brushSize);
        break;
      case 'eraser':
        updatePixel(index, null, 1);
        break;
      case 'fill':
        floodFill(index, activeLayer.pixels[index], currentColor);
        break;
      case 'eyedropper':
        for (const layer of project.layers) {
          if (layer.visible && layer.pixels[index]) {
            handleColorSelect(layer.pixels[index]!);
            setCurrentTool('pencil');
            break;
          }
        }
        break;
    }
  }, [currentTool, currentColor, brushSize, activeLayer.pixels, project.layers, updatePixel, floodFill, handleColorSelect]);

  return {
    currentColor,
    setCurrentColor,
    colorHistory,
    currentTool,
    setCurrentTool,
    brushSize,
    setBrushSize,
    activeLayer,
    activeLayerColors,
    handleColorPreview,
    handleColorSelect,
    executeTool,
  };
}
