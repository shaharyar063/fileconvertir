import { Archive, FileText, Film, Image, Music, Type } from 'lucide-react';
import type { ShellCategory } from '@/lib/shell-data';

const ICONS = { image: Image, document: FileText, audio: Music, video: Film, font: Type, archive: Archive };

/** Pastel rounded tile with a category icon. */
export function CategoryIcon({ category, className = 'h-8 w-8' }: { category: ShellCategory['key']; className?: string }) {
  const meta = category;
  const Icon = ICONS[meta];
  const tile = {
    image: 'bg-tile-blue',
    document: 'bg-tile-coral',
    audio: 'bg-tile-green',
    video: 'bg-tile-lavender',
    font: 'bg-tile-yellow',
    archive: 'bg-tile-orange',
  }[meta];
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-[10px] text-tile-foreground ${tile} ${className}`}>
      <Icon className="h-[52%] w-[52%]" strokeWidth={2.2} />
    </span>
  );
}
