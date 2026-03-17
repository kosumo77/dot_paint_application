import React from 'react';
import { Icon } from '../ui/Icon';
import type { Layer } from '../../types';

interface LayerManagerProps {
  layers: Layer[];
  activeLayerId: string;
  onSetActiveLayer: (id: string) => void;
  onAddLayer: () => void;
  onDeleteLayer: (id: string) => void;
  onToggleVisibility: (id: string) => void;
  onMoveLayer: (index: number, direction: 'up' | 'down') => void;
}

export const LayerManager: React.FC<LayerManagerProps> = ({
  layers,
  activeLayerId,
  onSetActiveLayer,
  onAddLayer,
  onDeleteLayer,
  onToggleVisibility,
  onMoveLayer,
}) => {
  return (
    <aside className="w-72 bg-neutral-800 border-l border-neutral-700 flex flex-col overflow-hidden">
      <div className="p-4 border-b border-neutral-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon name="layers" size={18} className="text-blue-400" />
          <h2 className="font-semibold uppercase text-xs tracking-wider text-neutral-400">Layers</h2>
        </div>
        <button 
          onClick={onAddLayer}
          disabled={layers.length >= 30}
          className="p-1.5 bg-neutral-700 hover:bg-neutral-600 disabled:opacity-30 disabled:cursor-not-allowed rounded-md transition-colors"
          title={layers.length >= 30 ? "最大レイヤー数に達しました" : "Add Layer"}
        >
          <Icon name="plus" size={16} />
        </button>
      </div>
      
      <div className="flex-1 overflow-auto py-2 flex flex-col gap-1 px-2 custom-scrollbar">
        {layers.map((layer, index) => (
          <div 
            key={layer.id}
            onClick={() => onSetActiveLayer(layer.id)}
            className={`group flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all ${activeLayerId === layer.id ? 'bg-blue-600/20 border border-blue-500/50' : 'hover:bg-neutral-700 border border-transparent'}`}
          >
            <button 
              onClick={(e) => { e.stopPropagation(); onToggleVisibility(layer.id); }}
              className={`${layer.visible ? 'text-neutral-300' : 'text-neutral-600'} hover:text-white`}
            >
              <Icon name={layer.visible ? 'eye' : 'eye-off'} size={16} />
            </button>
            
            <div className="flex-1">
              <span className={`text-sm ${activeLayerId === layer.id ? 'font-semibold text-blue-100' : 'text-neutral-300'}`}>
                {layer.name}
              </span>
            </div>

            <div className="hidden group-hover:flex items-center gap-1">
              <button onClick={(e) => { e.stopPropagation(); onMoveLayer(index, 'up'); }} className="p-1 hover:bg-neutral-600 rounded"><Icon name="up" size={14} /></button>
              <button onClick={(e) => { e.stopPropagation(); onMoveLayer(index, 'down'); }} className="p-1 hover:bg-neutral-600 rounded"><Icon name="down" size={14} /></button>
              <button onClick={(e) => { e.stopPropagation(); onDeleteLayer(layer.id); }} className="p-1 hover:bg-red-900/50 text-red-400 rounded"><Icon name="trash" size={14} /></button>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
};
