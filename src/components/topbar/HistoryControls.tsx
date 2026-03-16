import React from 'react';
import { Icon } from '../Icon';

interface HistoryControlsProps {
  onUndo: () => void;
  onRedo: () => void;
  undoDisabled: boolean;
  redoDisabled: boolean;
}

export const HistoryControls: React.FC<HistoryControlsProps> = ({
  onUndo,
  onRedo,
  undoDisabled,
  redoDisabled,
}) => (
  <div className="flex items-center gap-1 bg-neutral-700 p-1 rounded-md">
    <button 
      onClick={onUndo} disabled={undoDisabled}
      className="p-1.5 hover:bg-neutral-600 disabled:opacity-30 disabled:hover:bg-transparent rounded transition-colors"
      title="Undo (Ctrl+Z)"
    >
      <Icon name="undo" />
    </button>
    <button 
      onClick={onRedo} disabled={redoDisabled}
      className="p-1.5 hover:bg-neutral-600 disabled:opacity-30 disabled:hover:bg-transparent rounded transition-colors"
      title="Redo (Ctrl+Y)"
    >
      <Icon name="redo" />
    </button>
  </div>
);
