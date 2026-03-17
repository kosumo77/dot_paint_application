import React from 'react';
import { Button } from '../ui/Button';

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
    <Button 
      iconLeft="undo" 
      onClick={onUndo} 
      disabled={undoDisabled} 
      variant="ghost" 
      size="sm" 
      title="Undo (Ctrl+Z)"
      className="px-1.5"
    />
    <Button 
      iconLeft="redo" 
      onClick={onRedo} 
      disabled={redoDisabled} 
      variant="ghost" 
      size="sm" 
      title="Redo (Ctrl+Y)"
      className="px-1.5"
    />
  </div>
);
