import { useCallback } from 'react';
import type { Layer, Project } from '../types';
import { hexToRgb, rgbToHsl, hslToRgb, rgbToHex, getSquaredDistance } from '../utils/colorUtils';

export function useColorTransformation(
  project: Project,
  activeLayerId: string,
  updateLayers: (newLayers: Layer[]) => void
) {
  const replaceColors = useCallback((sourceHex: string, targetHex: string, tolerance: number) => {
    const srcRgb = hexToRgb(sourceHex);
    const tgtRgb = hexToRgb(targetHex);
    const srcHsl = rgbToHsl(srcRgb.r, srcRgb.g, srcRgb.b);
    const tgtHsl = rgbToHsl(tgtRgb.r, tgtRgb.g, tgtRgb.b);
    
    const dH = tgtHsl.h - srcHsl.h;
    const dS = tgtHsl.s - srcHsl.s;
    const dL = tgtHsl.l - srcHsl.l;

    const maxDist = Math.sqrt(255 ** 2 * 3);
    const thresholdSq = ((tolerance / 100) * maxDist) ** 2;

    const newLayers = project.layers.map(layer => {
      if (layer.id !== activeLayerId) return layer;
      const newPixels = layer.pixels.map(p => {
        if (!p) return null;
        const pRgb = hexToRgb(p);
        const distSq = getSquaredDistance(srcRgb, pRgb);
        
        if (distSq <= thresholdSq) {
          const pHsl = rgbToHsl(pRgb.r, pRgb.g, pRgb.b);
          let newH = (pHsl.h + dH) % 360;
          if (newH < 0) newH += 360;
          const newS = Math.max(0, Math.min(100, pHsl.s + dS));
          const newL = Math.max(0, Math.min(100, pHsl.l + dL));
          return rgbToHex(hslToRgb(newH, newS, newL));
        }
        return p;
      });
      return { ...layer, pixels: newPixels };
    });

    updateLayers(newLayers);
  }, [project.layers, activeLayerId, updateLayers]);

  return { replaceColors };
}
