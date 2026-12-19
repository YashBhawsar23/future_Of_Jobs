import type { HTMLAttributes, ReactNode } from 'react';

export type ContainerVariant = 'editorial' | 'story' | 'explorer' | 'wide';

const WIDTH_CLASSES: Record<ContainerVariant, string> = {
  editorial: 'max-w-[68ch]',
  story: 'max-w-[960px]',
  explorer: 'max-w-[1280px]',
  wide: 'max-w-[1440px]',
};

interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  variant?: ContainerVariant;
  children: ReactNode;
}

export function Container({
  variant = 'explorer',
  className = '',
  children,
  ...rest
}: ContainerProps) {
  return (
    <div
      className={`mx-auto w-full px-4 sm:px-6 md:px-8 lg:px-10 ${WIDTH_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

interface SectionBandProps {
  surface?: 'canvas' | 'primary' | 'recessed';
  bordered?: boolean;
  className?: string;
  id?: string;
  children: ReactNode;
}

const SURFACE_BG: Record<'canvas' | 'primary' | 'recessed', string> = {
  canvas: 'bg-[var(--bg-canvas)]',
  primary: 'bg-[var(--bg-surface)]',
  recessed: 'bg-[var(--bg-recessed)]',
};

export function SectionBand({
  surface = 'canvas',
  bordered = true,
  className = '',
  id,
  children,
}: SectionBandProps) {
  return (
    <section
      id={id}
      className={`scroll-mt-24 py-10 md:py-14 ${SURFACE_BG[surface]} ${
        bordered ? 'border-t border-[var(--border-subtle)]' : ''
      } ${className}`}
    >
      {children}
    </section>
  );
}

interface SplitStageProps {
  left: ReactNode;
  right: ReactNode;
  stickyRight?: boolean;
  className?: string;
}

export function SplitStage({ left, right, stickyRight = false, className = '' }: SplitStageProps) {
  return (
    <div className={`grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10 ${className}`}>
      <div className="lg:col-span-5">{left}</div>
      <div className={`lg:col-span-7 ${stickyRight ? 'lg:sticky lg:top-24' : ''}`}>{right}</div>
    </div>
  );
}

interface ResponsiveGridProps {
  columns?: 2 | 3 | 4;
  children: ReactNode;
  className?: string;
}

export function ResponsiveGrid({ columns = 3, children, className = '' }: ResponsiveGridProps) {
  const colClass =
    columns === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : columns === 2
        ? 'grid-cols-1 md:grid-cols-2'
        : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return <div className={`grid gap-5 md:gap-6 ${colClass} ${className}`}>{children}</div>;
}
