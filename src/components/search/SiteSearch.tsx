'use client';

import { useMemo, useState } from 'react';
import { cn } from '@/lib/cn';

export interface SearchItem {
  title: string;
  href: string;
  description: string;
  kind: 'tool' | 'post';
}

interface Props {
  items: SearchItem[];
  placeholder: string;
  emptyLabel: string;
}

export default function SiteSearch({ items, placeholder, emptyLabel }: Props) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return items
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q),
      )
      .slice(0, 8);
  }, [items, query]);

  return (
    <div className="relative w-full max-w-xs sm:max-w-sm">
      <label className="sr-only" htmlFor="site-search">
        {placeholder}
      </label>
      <input
        id="site-search"
        type="search"
        name="q"
        placeholder={placeholder}
        autoComplete="off"
        className="min-h-11 w-full rounded-md border border-border bg-bg px-3 text-body-sm text-text-primary placeholder:text-text-secondary"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
      />
      {open && query.trim() && (
        <ul
          className={cn(
            'absolute z-50 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border border-border bg-bg py-1 shadow-overlay',
          )}
          role="listbox"
        >
          {results.length === 0 ? (
            <li className="px-3 py-2 text-body-sm text-text-secondary">{emptyLabel}</li>
          ) : (
            results.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="block px-3 py-2 hover:bg-surface-hover"
                  role="option"
                >
                  <span className="text-body-sm font-medium text-text-primary">{item.title}</span>
                  <span className="mt-0.5 block truncate text-caption text-text-secondary">
                    {item.description}
                  </span>
                </a>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
