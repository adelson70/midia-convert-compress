import { cn } from '@/lib/cn';

export function button(
  variant: 'primary' | 'secondary' | 'ghost' = 'primary',
  className?: string,
): string {
  const base =
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-body-sm font-medium transition-colors duration-(--duration-fast) disabled:cursor-not-allowed disabled:opacity-45';
  if (variant === 'primary') {
    return cn(
      base,
      'bg-accent text-accent-fg hover:bg-accent-hover',
      className,
    );
  }
  if (variant === 'secondary') {
    return cn(
      base,
      'border border-border bg-surface text-text-primary hover:bg-surface-hover',
      className,
    );
  }
  return cn(
    base,
    'text-text-secondary hover:bg-surface-hover hover:text-text-primary',
    className,
  );
}

export function card(className?: string): string {
  return cn(
    'rounded-lg border border-border bg-surface p-5 transition-colors hover:border-outline-variant',
    className,
  );
}

export function cardInteractive(className?: string): string {
  return cn(card(), 'hover:bg-surface-hover', className);
}

export function panel(className?: string): string {
  return cn(
    'rounded-workshop-lg border border-border bg-surface shadow-overlay',
    className,
  );
}

export function monoLabel(className?: string): string {
  return cn('font-mono-label uppercase text-text-secondary', className);
}

export function chip(className?: string): string {
  return cn(
    'inline-flex items-center gap-1.5 rounded px-2.5 py-1 font-mono-label border border-outline-variant bg-surface-container text-text-secondary',
    className,
  );
}

export function dropzone(active: boolean, className?: string): string {
  return cn(
    'flex min-h-[280px] flex-col items-center justify-center gap-6 rounded-workshop-lg border-2 border-dashed p-8 text-center transition-colors',
    active
      ? 'border-accent bg-surface-container-low'
      : 'border-outline-variant bg-surface hover:border-primary hover:bg-surface-container-low',
    className,
  );
}

export function pageMain(className?: string): string {
  return cn(
    'mx-auto w-full max-w-container px-margin-mobile py-12 sm:px-margin-desktop sm:py-16',
    className,
  );
}

export function inputField(className?: string): string {
  return cn(
    'min-h-11 w-full rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2 text-body-sm text-text-primary placeholder:text-text-secondary focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent',
    className,
  );
}

export function selectField(className?: string): string {
  return cn(inputField(), 'appearance-none pr-8', className);
}
