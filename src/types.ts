export type Tool = 'pencil' | 'eraser' | 'fill' | 'eyedropper' | 'brush';

export interface Layer {
  id: string;
  name: string;
  visible: boolean;
  pixels: (string | null)[];
}

export interface Project {
  width: number;
  height: number;
  layers: Layer[];
}
