import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { Project, Layer } from '../types';

const DEFAULT_WIDTH = 32;
const DEFAULT_HEIGHT = 32;

export const createNewLayer = (id: string, name: string, width: number, height: number): Layer => ({
  id,
  name,
  visible: true,
  pixels: Array(width * height).fill(null),
});

export function usePixelProject(saveToHistory: (layers: Layer[]) => void) {
  const [project, setProject] = useLocalStorage<Project>('dot-pix-project', {
    width: DEFAULT_WIDTH,
    height: DEFAULT_HEIGHT,
    layers: [createNewLayer('1', 'Layer 1', DEFAULT_WIDTH, DEFAULT_HEIGHT)],
  });

  const updateLayers = useCallback((newLayers: Layer[]) => {
    setProject(prev => ({ ...prev, layers: newLayers }));
    saveToHistory(newLayers);
  }, [setProject, saveToHistory]);

  const resizeProject = useCallback((newSize: number, onZoomAdjust: (size: number) => void) => {
    const oldSize = project.width;
    if (newSize === oldSize) return;

    const scale = newSize / oldSize;
    const newLayers = project.layers.map(layer => {
      const newPixels = Array(newSize * newSize).fill(null);
      for (let y = 0; y < newSize; y++) {
        for (let x = 0; x < newSize; x++) {
          const oldX = (x / scale) | 0;
          const oldY = (y / scale) | 0;
          if (oldX < oldSize && oldY < oldSize) {
            newPixels[y * newSize + x] = layer.pixels[oldY * oldSize + oldX];
          }
        }
      }
      return { ...layer, pixels: newPixels };
    });

    setProject({ width: newSize, height: newSize, layers: newLayers });
    saveToHistory(newLayers);
    onZoomAdjust(newSize);
  }, [project.width, project.layers, setProject, saveToHistory]);

  const resetProject = useCallback(() => {
    if (!window.confirm('キャンバスの内容をすべてリセットしますか？')) return;
    const newLayers = project.layers.map(layer => ({
      ...layer,
      pixels: Array(project.width * project.height).fill(null)
    }));
    updateLayers(newLayers);
  }, [project.width, project.height, project.layers, updateLayers]);

  return {
    project,
    setProject,
    updateLayers,
    resizeProject,
    resetProject,
  };
}
