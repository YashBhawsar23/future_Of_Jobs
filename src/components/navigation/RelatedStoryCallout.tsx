import { ArrowRight, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Container, SectionBand } from '@/components/layout/Container';

interface RelatedStoryCalloutProps {
  storyId: string;
  slug: string;
  title: string;
  reason: string;
}

/**
 * Subtle, non-intrusive cross-link connecting data explorers to a matching
 * plain-language visual story in Stage 9.
 */
export function RelatedStoryCallout({
  storyId,
  slug,
  title,
  reason,
}: RelatedStoryCalloutProps) {
  return (
    <SectionBand surface="canvas" className="border-t border-[var(--border-subtle)] py-6">
      <Container variant="explorer">
        <div className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-sm">
            <BookOpen
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)]"
            />
            <p className="text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">
                Read the story ({storyId}): {title}
              </strong>{' '}
              — {reason}
            </p>
          </div>
          <Link
            to={`/stories/${slug}`}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] no-underline hover:underline"
          >
            Open story
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </Link>
        </div>
      </Container>
    </SectionBand>
  );
}
