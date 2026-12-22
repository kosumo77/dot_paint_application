import { create } from 'zustand';
import type { Project, Layer, Tool } from '../types';
import { db } from '../utils/db';

const DEFAULT_WIDTH = 32;
const DEFAULT_HEIGHT = 32;
const MAX_HISTORY = 50;
const MAX_LAYERS = 30;
const STORAGE_KEY = 'dot-pix-project-id';
const INITIAL_COLOR_HISTORY = ['#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#ffff00'];

const getZoomForSize = (size: number): number => {
  if (size <= 16) return 25;
  if (size <= 32) return 15;
  if (size <= 64) return 8;
  return 4;
};

export const generateLayerId = (): string =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 11);

export const createNewLayer = (id: string, name: string, width: number, height: number): Layer => ({
  id,
  name,
  visible: true,
  pixels: Array(width * height).fill(null),
});

const cloneLayers = (layers: Layer[]): Layer[] =>
  layers.map(layer => ({ ...layer, pixels: [...layer.pixels] }));

const pushHistory = (history: Layer[][], historyIndex: number, layers: Layer[]) => {
  const nextHistory = [...history.slice(0, historyIndex + 1), cloneLayers(layers)];
  if (nextHistory.length > MAX_HISTORY) {
    nextHistory.shift();
  }
  return {
    history: nextHistory,
    historyIndex: nextHistory.length - 1,
  };
};

interface AppState {
  // Project State
  projectId: string;
  projectName: string;
  project: Project;
  activeLayerId: string;
  // UI State
  zoom: number;
  showGrid: boolean;
  currentTool: Tool;
  currentColor: string;
  colorHistory: string[];
  brushSize: number;
  // History State
  history: Layer[][];
  historyIndex: number;
  // Basic Actions
  initStore: () => Promise<void>;
  setProject: (project: Project | ((prev: Project) => Project)) => void;
  setActiveLayerId: (id: string) => void;
  setZoom: (zoom: number) => void;
  setShowGrid: (show: boolean) => void;
  setCurrentTool: (tool: Tool) => void;
  setCurrentColor: (color: string) => void;
  selectColor: (color: string) => void;
  setBrushSize: (size: number) => void;
  // Layer Operations
  updateLayers: (layers: Layer[]) => void;
  addLayer: (name?: string, pixels?: (string | null)[]) => boolean;
  deleteLayer: (id: string) => void;
  toggleLayerVisibility: (id: string) => void;
  moveLayer: (index: number, direction: 'up' | 'down') => void;
  // History Operations
  saveToHistory: (layers: Layer[]) => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  // Project Operations
  resizeProject: (newSize: number) => void;
  resetProject: () => void;
  saveToDB: () => Promise<void>;
}

const initialLayer = createNewLayer('1', 'Layer 1', DEFAULT_WIDTH, DEFAULT_HEIGHT);

export const useStore = create<AppState>((set, get) => ({
  projectId: 'default-project',
  projectName: 'Untitled',
  project: {
    width: DEFAULT_WIDTH,
    height: DEFAULT_HEIGHT,
    layers: [initialLayer],
  },
  activeLayerId: '1',
  zoom: 15,
  showGrid: true,
  currentTool: 'pencil',
  currentColor: '#000000',
  colorHistory: INITIAL_COLOR_HISTORY,
  brushSize: 2,
  history: [cloneLayers([initialLayer])],
  historyIndex: 0,

  initStore: async () => {
    try {
      const lastId = localStorage.getItem(STORAGE_KEY) || 'default-project';
      const saved = await db.getProject(lastId);
      if (saved && saved.project.layers.length > 0) {
        set({
          projectId: saved.id,
          projectName: saved.name,
          project: saved.project,
          activeLayerId: saved.project.layers[0].id,
          zoom: getZoomForSize(saved.project.width),
          history: [cloneLayers(saved.project.layers)],
          historyIndex: 0,
        });
      }
    } catch (error) {
      console.error('Failed to load project from IndexedDB:', error);
    }
  },

  setProject: (projectOrUpdater) => {
    set((state) => ({
      project: typeof projectOrUpdater === 'function' ? projectOrUpdater(state.project) : projectOrUpdater,
    }));
    void get().saveToDB();
  },

  setActiveLayerId: (id) => set({ activeLayerId: id }),
  setZoom: (zoom) => set({ zoom }),
  setShowGrid: (show) => set({ showGrid: show }),
  setCurrentTool: (tool) => set({ currentTool: tool }),
  setCurrentColor: (color) => set({ currentColor: color }),
  selectColor: (color) => set((state) => ({
    currentColor: color,
    colorHistory: [color, ...state.colorHistory.filter(c => c !== color)].slice(0, 12),
  })),
  setBrushSize: (size) => set({ brushSize: size }),

  updateLayers: (newLayers) => {
    set((state) => ({
      project: { ...state.project, layers: newLayers },
      ...pushHistory(state.history, state.historyIndex, newLayers),
    }));
    void get().saveToDB();
  },

  addLayer: (name, pixels) => {
    const { project, updateLayers, setActiveLayerId } = get();
    if (project.layers.length >= MAX_LAYERS) {
      alert(`レイヤー数は最大${MAX_LAYERS}枚までです。`);
      return false;
    }
    const id = generateLayerId();
    const layer = createNewLayer(id, name ?? `Layer ${project.layers.length + 1}`, project.width, project.height);
    if (pixels) {
      layer.pixels = pixels;
    }
    updateLayers([layer, ...project.layers]);
    setActiveLayerId(id);
    return true;
  },

  deleteLayer: (id) => {
    const { project, activeLayerId, updateLayers, setActiveLayerId } = get();
    if (project.layers.length <= 1) return;
    const newLayers = project.layers.filter(l => l.id !== id);
    updateLayers(newLayers);
    if (activeLayerId === id) {
      setActiveLayerId(newLayers[0].id);
    }
  },

  toggleLayerVisibility: (id) => {
    const { project, updateLayers } = get();
    updateLayers(project.layers.map(l => (l.id === id ? { ...l, visible: !l.visible } : l)));
  },

  moveLayer: (index, direction) => {
    const { project, updateLayers } = get();
    const newLayers = [...project.layers];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newLayers.length) return;
    [newLayers[index], newLayers[targetIndex]] = [newLayers[targetIndex], newLayers[index]];
    updateLayers(newLayers);
  },

  saveToHistory: (layers) => set((state) => pushHistory(state.history, state.historyIndex, layers)),

  undo: () => {
    const { history, historyIndex, canUndo } = get();
    if (!canUndo()) return;
    const prevLayers = cloneLayers(history[historyIndex - 1]);
    set((state) => ({
      project: { ...state.project, layers: prevLayers },
      historyIndex: historyIndex - 1,
    }));
    void get().saveToDB();
  },

  redo: () => {
    const { history, historyIndex, canRedo } = get();
    if (!canRedo()) return;
    const nextLayers = cloneLayers(history[historyIndex + 1]);
    set((state) => ({
      project: { ...state.project, layers: nextLayers },
      historyIndex: historyIndex + 1,
    }));
    void get().saveToDB();
  },

  canUndo: () => get().historyIndex > 0,
  canRedo: () => get().historyIndex < get().history.length - 1,

  resizeProject: (newSize) => {
    const { project } = get();
    const oldSize = project.width;
    if (newSize === oldSize) return;
    const scale = newSize / oldSize;
    const newLayers = project.layers.map(layer => {
      const newPixels: (string | null)[] = Array(newSize * newSize).fill(null);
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
    set((state) => ({
      project: { width: newSize, height: newSize, layers: newLayers },
      zoom: getZoomForSize(newSize),
      ...pushHistory(state.history, state.historyIndex, newLayers),
    }));
    void get().saveToDB();
  },

  resetProject: () => {
    if (!window.confirm('キャンバスの内容をすべてリセットしますか？')) return;
    const { project, updateLayers } = get();
    const newLayers = project.layers.map(layer => ({
      ...layer,
      pixels: Array(project.width * project.height).fill(null),
    }));
    updateLayers(newLayers);
  },

  saveToDB: async () => {
    const { projectId, projectName, project } = get();
    try {
      await db.saveProject(projectId, projectName, project);
      localStorage.setItem(STORAGE_KEY, projectId);
    } catch (error) {
      console.error('Failed to save project to IndexedDB:', error);
    }
  },
}));
