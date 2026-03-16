import type { Project } from '../types';

export interface SerializedLayer {
  id: string;
  name: string;
  visible: boolean;
  pixels: number[]; // 色を数値(0xRRGGBB)で保持。nullは-1。
}

export interface SerializedProject {
  width: number;
  height: number;
  layers: SerializedLayer[];
}

/**
 * 16進数カラーコードを数値に変換 ("#ffffff" -> 16777215)
 */
const hexToNumber = (hex: string | null): number => {
  if (hex === null) return -1;
  return parseInt(hex.slice(1), 16);
};

/**
 * 数値を16進数カラーコードに変換 (16777215 -> "#ffffff")
 */
const numberToHex = (num: number): string | null => {
  if (num === -1) return null;
  return `#${num.toString(16).padStart(6, '0')}`;
};

/**
 * プロジェクトデータを保存用の数値データに変換
 */
export const serializeProject = (project: Project): SerializedProject => {
  return {
    ...project,
    layers: project.layers.map(layer => ({
      ...layer,
      pixels: layer.pixels.map(hexToNumber)
    }))
  };
};

/**
 * 保存用の数値データをプロジェクトデータ（文字列）に復元
 */
export const deserializeProject = (serialized: SerializedProject): Project => {
  return {
    ...serialized,
    layers: serialized.layers.map(layer => ({
      ...layer,
      pixels: layer.pixels.map(numberToHex)
    }))
  };
};
