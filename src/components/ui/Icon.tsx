import React from 'react';
import { 
  Pencil, Eraser, PaintBucket, Pipette, Brush, 
  Grid3X3, Undo2, Redo2, RotateCcw, Download, 
  Image as ImageIcon, PaintRoller, Check, X, 
  Upload, Info, Plus, Trash2, Eye, EyeOff, 
  ChevronUp, ChevronDown, Layers, type LucideIcon
} from 'lucide-react';

export type IconName = 
  | 'pencil' | 'eraser' | 'fill' | 'eyedropper' | 'brush'
  | 'grid' | 'undo' | 'redo' | 'reset' | 'download'
  | 'image' | 'replace' | 'check' | 'close'
  | 'upload' | 'info' | 'plus' | 'trash' | 'eye' | 'eye-off'
  | 'up' | 'down' | 'layers';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number | string;
}

const iconMap: Record<IconName, LucideIcon> = {
  pencil: Pencil,
  eraser: Eraser,
  fill: PaintBucket,
  eyedropper: Pipette,
  brush: Brush,
  grid: Grid3X3,
  undo: Undo2,
  redo: Redo2,
  reset: RotateCcw,
  download: Download,
  image: ImageIcon,
  replace: PaintRoller,
  check: Check,
  close: X,
  upload: Upload,
  info: Info,
  plus: Plus,
  trash: Trash2,
  eye: Eye,
  'eye-off': EyeOff,
  up: ChevronUp,
  down: ChevronDown,
  layers: Layers,
};

export const Icon: React.FC<IconProps> = ({ name, size = 18, ...props }) => {
  const LucideIcon = iconMap[name];
  if (!LucideIcon) return null;
  return <LucideIcon size={size} {...props} />;
};
