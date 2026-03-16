import React from 'react';
import { Icon } from '../Icon';

interface ProjectActionsProps {
  onExport: () => void;
  onImportImageClick: () => void;
  onReplaceColorsClick: () => void;
  onReset: () => void;
}

export const ProjectActions: React.FC<ProjectActionsProps> = ({
  onExport,
  onImportImageClick,
  onReplaceColorsClick,
  onReset,
}) => (
  <div className="flex items-center gap-2">
    <button 
      onClick={onImportImageClick}
      className="flex items-center gap-2 bg-neutral-700 hover:bg-neutral-600 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
      title="Import Image"
    >
      <Icon name="image" size={18} className="text-neutral-400" />
      Import
    </button>
    
    <button 
      onClick={onReplaceColorsClick}
      className="flex items-center gap-2 bg-neutral-700 hover:bg-neutral-600 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
      title="Replace Colors"
    >
      <Icon name="replace" size={18} className="text-neutral-400" />
      Replace
    </button>

    <button 
      onClick={onReset}
      className="p-2 bg-neutral-700 hover:bg-red-900/40 text-neutral-300 hover:text-red-400 rounded-md transition-colors"
      title="Reset All Layers"
    >
      <Icon name="reset" size={18} />
    </button>

    <button 
      onClick={onExport}
      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-md font-medium transition-colors"
    >
      <Icon name="download" size={18} />
      Export
    </button>
  </div>
);
