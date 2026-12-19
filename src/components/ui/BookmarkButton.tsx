import { Bookmark } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { usePreferencesStore } from '@/stores/usePreferencesStore';
import type { BookmarkItem } from '@/types';

interface BookmarkButtonProps {
  id: string;
  route: string;
  title: string;
  category: BookmarkItem['category'];
  size?: 'sm' | 'md';
  compact?: boolean;
}

export function BookmarkButton({
  id,
  route,
  title,
  category,
  size = 'sm',
  compact = false,
}: BookmarkButtonProps) {
  const { bookmarks, toggleBookmark } = usePreferencesStore();
  const isSaved = bookmarks.some((b) => b.id === id);

  if (compact) {
    return (
      <button
        type="button"
        aria-pressed={isSaved}
        aria-label={isSaved ? `Remove ${title} bookmark` : `Bookmark ${title}`}
        onClick={() => toggleBookmark({ id, route, title, category })}
        className={`rounded-[var(--radius-xs)] border p-1.5 ${
          isSaved
            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
            : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
        }`}
      >
        <Bookmark aria-hidden="true" className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
      </button>
    );
  }

  return (
    <Button
      variant={isSaved ? 'primary' : 'secondary'}
      size={size}
      aria-pressed={isSaved}
      onClick={() => toggleBookmark({ id, route, title, category })}
    >
      <Bookmark aria-hidden="true" className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
      <span>{isSaved ? 'Saved' : 'Save bookmark'}</span>
    </Button>
  );
}
