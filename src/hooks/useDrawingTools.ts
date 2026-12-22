import { useCallback, useMemo } from 'react';
import { useStore } from '../store/useStore';

export function useDrawingTools() {
  const project = useStore(s => s.project);
  const activeLayerId = useStore(s => s.activeLayerId);
  const currentTool = useStore(s => s.currentTool);
  const currentColor = useStore(s => s.currentColor);
  const colorHistory = useStore(s => s.colorHistory);
  const brushSize = useStore(s => s.brushSize);
  const setProject = useStore(s => s.setProject);
  const setCurrentTool = useStore(s => s.setCurrentTool);
  const setCurrentColor = useStore(s => s.setCurrentColor);
  const selectColor = useStore(s => s.selectColor);
  const saveToHistory = useStore(s => s.saveToHistory);

  const activeLayer = useMemo(
    () => project.layers.find(l => l.id === activeLayerId) || project.layers[0],
    [project.layers, activeLayerId]
  );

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

  const floodFill = useCallback((index: number, targetColor: string | null, replacementColor: string | null) => {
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
          const y = (i / w) | 0;
          if (x > 0) stack.push(i - 1);
          if (x < w - 1) stack.push(i + 1);
          if (y > 0) stack.push(i - w);
          if (y < h - 1) stack.push(i + w);
        }
      }
      const newLayers = prev.layers.map(l => (l.id === activeLayerId ? { ...l, pixels: newPixels } : l));
      saveToHistory(newLayers);
      return { ...prev, layers: newLayers };
    });
  }, [activeLayerId, setProject, saveToHistory]);

  const executeTool = useCallback((index: number) => {
    if (currentTool === 'fill') {
      floodFill(index, activeLayer.pixels[index], currentColor);
      return;
    }
    if (currentTool === 'eyedropper') {
      for (const layer of project.layers) {
        if (layer.visible && layer.pixels[index]) {
          selectColor(layer.pixels[index]!);
          setCurrentTool('pencil');
          break;
        }
      }
    }
  }, [currentTool, currentColor, activeLayer.pixels, project.layers, floodFill, selectColor, setCurrentTool]);

  return {
    currentColor,
    colorHistory,
    currentTool,
    brushSize,
    activeLayer,
    activeLayerColors,
    handleColorPreview: setCurrentColor,
    handleColorSelect: selectColor,
    executeTool,
  };
}
