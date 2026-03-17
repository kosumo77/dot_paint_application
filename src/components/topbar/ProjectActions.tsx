import React from 'react';
import { Button } from '../ui/Button';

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
    <Button 
      label="Import" 
      iconLeft="image" 
      onClick={onImportImageClick} 
      title="Import Image"
    />
    
    <Button 
      label="Replace" 
      iconLeft="replace" 
      onClick={onReplaceColorsClick} 
      title="Replace Colors"
    />

    <Button 
      iconLeft="reset" 
      onClick={onReset} 
      variant="ghost" 
      title="Reset All Layers" 
      className="p-2" // Adjust padding since it's icon only
    />

    <Button 
      label="Export" 
      iconLeft="download" 
      onClick={onExport} 
      variant="primary" 
    />
  </div>
);
