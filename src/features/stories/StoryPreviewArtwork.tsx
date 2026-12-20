import type { StoryPreviewMotif } from '@/lib/stories/storyTypes';

interface StoryPreviewArtworkProps {
  motif: StoryPreviewMotif;
  heightClass?: string;
}

/**
 * Abstract, token-driven editorial SVG motifs for /stories cards.
 * Decorative only (aria-hidden) — never encodes unverified data values.
 */
export function StoryPreviewArtwork({ motif, heightClass = 'h-28' }: StoryPreviewArtworkProps) {
  return (
    <div
      aria-hidden="true"
      className={`relative flex w-full items-center justify-center overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] ${heightClass}`}
    >
      {motif === 'horizon' && (
        <svg viewBox="0 0 240 100" className="h-full w-full" fill="none">
          <line x1="20" y1="68" x2="220" y2="68" stroke="var(--border-strong)" strokeWidth="1.5" />
          <rect x="34" y="34" width="38" height="34" rx="3" fill="var(--data-growth)" opacity="0.82" />
          <rect x="86" y="48" width="38" height="20" rx="3" fill="var(--data-decline)" opacity="0.72" />
          <rect x="138" y="40" width="38" height="28" rx="3" fill="var(--accent-primary)" opacity="0.88" />
          <path d="M188 54 L212 30" stroke="var(--text-primary)" strokeWidth="2" strokeLinecap="round" opacity="0.4" />
          <circle cx="212" cy="30" r="3.5" fill="var(--accent-primary)" />
        </svg>
      )}
      {motif === 'network' && (
        <svg viewBox="0 0 240 100" className="h-full w-full" fill="none">
          <g stroke="var(--border-strong)" strokeWidth="1.5" opacity="0.75">
            <line x1="60" y1="50" x2="120" y2="26" />
            <line x1="60" y1="50" x2="120" y2="74" />
            <line x1="120" y1="26" x2="180" y2="50" />
            <line x1="120" y1="74" x2="180" y2="50" />
            <line x1="120" y1="26" x2="120" y2="74" strokeDasharray="3 3" />
          </g>
          <circle cx="60" cy="50" r="10" fill="var(--accent-primary)" opacity="0.9" />
          <circle cx="120" cy="26" r="8" fill="var(--data-growth)" opacity="0.85" />
          <circle cx="120" cy="74" r="8" fill="var(--text-muted)" opacity="0.7" />
          <circle cx="180" cy="50" r="10" fill="var(--accent-primary)" opacity="0.6" />
        </svg>
      )}
      {motif === 'growth' && (
        <svg viewBox="0 0 240 100" className="h-full w-full" fill="none">
          <path d="M24 76 L216 76" stroke="var(--border-strong)" strokeWidth="1.2" />
          <rect x="34" y="60" width="24" height="16" rx="2" fill="var(--accent-primary)" opacity="0.45" />
          <rect x="72" y="48" width="24" height="28" rx="2" fill="var(--accent-primary)" opacity="0.62" />
          <rect x="110" y="38" width="24" height="38" rx="2" fill="var(--data-growth)" opacity="0.78" />
          <rect x="148" y="26" width="24" height="50" rx="2" fill="var(--data-growth)" opacity="0.92" />
          <path
            d="M42 54 Q98 44 164 20"
            stroke="var(--text-primary)"
            strokeWidth="1.75"
            strokeDasharray="4 3"
            opacity="0.45"
          />
          <circle cx="196" cy="28" r="5" fill="var(--data-growth)" opacity="0.5" />
        </svg>
      )}
      {motif === 'decline' && (
        <svg viewBox="0 0 240 100" className="h-full w-full" fill="none">
          <path d="M24 78 L216 78" stroke="var(--border-strong)" strokeWidth="1.2" />
          <rect x="36" y="26" width="24" height="52" rx="2" fill="var(--data-decline)" opacity="0.88" />
          <rect x="76" y="38" width="24" height="40" rx="2" fill="var(--data-decline)" opacity="0.7" />
          <rect x="116" y="50" width="24" height="28" rx="2" fill="var(--data-decline)" opacity="0.54" />
          <rect x="156" y="60" width="24" height="18" rx="2" fill="var(--text-muted)" opacity="0.5" />
          <path d="M48 22 Q112 36 172 56" stroke="var(--text-primary)" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.4" />
        </svg>
      )}
      {motif === 'grid100' && (
        <svg viewBox="0 0 240 100" className="h-full w-full" fill="none">
          {Array.from({ length: 40 }).map((_, idx) => {
            const col = idx % 10;
            const row = Math.floor(idx / 10);
            const fill =
              col < 4
                ? 'var(--text-muted)'
                : col < 7
                  ? 'var(--accent-primary)'
                  : col < 9
                    ? 'var(--data-growth)'
                    : 'var(--data-decline)';
            return (
              <circle
                key={idx}
                cx={48 + col * 16}
                cy={24 + row * 17}
                r="4.5"
                fill={fill}
                opacity={col < 4 ? 0.55 : 0.88}
              />
            );
          })}
        </svg>
      )}
      {motif === 'globe' && (
        <svg viewBox="0 0 240 100" className="h-full w-full" fill="none">
          <circle cx="120" cy="50" r="34" stroke="var(--border-strong)" strokeWidth="1.5" />
          <ellipse cx="120" cy="50" rx="18" ry="34" stroke="var(--border-strong)" strokeWidth="1.2" opacity="0.8" />
          <line x1="86" y1="50" x2="154" y2="50" stroke="var(--border-strong)" strokeWidth="1.2" />
          <line x1="92" y1="34" x2="148" y2="34" stroke="var(--border-strong)" strokeWidth="1" opacity="0.6" />
          <line x1="92" y1="66" x2="148" y2="66" stroke="var(--border-strong)" strokeWidth="1" opacity="0.6" />
          <circle cx="104" cy="40" r="4" fill="var(--accent-primary)" />
          <circle cx="136" cy="46" r="4.5" fill="var(--data-growth)" />
          <circle cx="116" cy="64" r="3.5" fill="var(--data-warning-graphic)" />
        </svg>
      )}
    </div>
  );
}
