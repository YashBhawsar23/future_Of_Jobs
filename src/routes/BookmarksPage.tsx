import { Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Container, SectionBand } from '@/components/layout/Container';
import { EmptyState } from '@/components/feedback/FeedbackStates';
import { Button } from '@/components/ui/Button';
import { usePreferencesStore } from '@/stores/usePreferencesStore';

export function BookmarksPage() {
  const { bookmarks, removeBookmark, clearBookmarks } = usePreferencesStore();

  return (
    <SectionBand surface="canvas" bordered={false}>
      <Container variant="story">
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-editorial text-3xl font-semibold text-[var(--text-primary)]">
                Saved Bookmarks
              </h1>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Stored strictly locally inside your browser — zero account or server tracking.
              </p>
            </div>
            {bookmarks.length > 0 && (
              <Button variant="secondary" size="sm" onClick={clearBookmarks}>
                <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                Clear all
              </Button>
            )}
          </div>

          {bookmarks.length === 0 ? (
            <EmptyState
              title="No saved bookmarks yet"
              description="Bookmark roles, skills, economies, or report sections across the platform to collect them here."
            />
          ) : (
            <ul className="divide-y divide-[var(--border-subtle)] rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              {bookmarks.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-4 px-4 py-3">
                  <div>
                    <Link
                      to={b.route}
                      className="text-sm font-medium text-[var(--text-primary)] no-underline hover:text-[var(--accent-primary)] hover:underline"
                    >
                      {b.title}
                    </Link>
                    <span className="block text-xs text-[var(--text-muted)]">
                      {b.category} · Saved {new Date(b.savedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeBookmark(b.id)}
                    aria-label={`Remove ${b.title}`}
                  >
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>
    </SectionBand>
  );
}
