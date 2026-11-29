'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

type SearchBarProps = {
  className?: string;
  autoFocus?: boolean;
  onClose?: () => void;
};

export function SearchBar({ className, autoFocus, onClose }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }

      if (e.key === 'Escape') {
        if (query) {
          setQuery('');
        } else if (onClose) {
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [query, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query)}`);
      if (onClose) {
        onClose();
      }
    }
  };

  const handleClear = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn('relative', className)}
      role="search"
    >
      <div className="relative">
        <Search
          className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: 'var(--mds-color-text-muted)' }}
          size={16}
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search archive &amp; garden... (⌘K)"
          className="w-full pl-10 pr-10 py-3 font-mono text-sm border outline-none transition-colors"
          style={{
            borderColor: 'var(--mds-color-border-default)',
            backgroundColor: 'var(--mds-color-bg-surface)',
            color: 'var(--mds-color-text-primary)',
          }}
          onFocus={(e) =>
            (e.currentTarget.style.borderColor =
              'var(--mds-color-brand-primary)')
          }
          onBlur={(e) =>
            (e.currentTarget.style.borderColor =
              'var(--mds-color-border-default)')
          }
          aria-label="Search posts"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors"
            style={{ color: 'var(--mds-color-text-muted)' }}
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>
      <p
        className="mt-2 font-mono text-xs uppercase tracking-[0.14em]"
        style={{ color: 'var(--mds-color-text-muted)' }}
      >
        Press{' '}
        <kbd
          className="px-1.5 py-0.5 border"
          style={{
            backgroundColor: 'var(--mds-color-bg-overlay)',
            borderColor: 'var(--mds-color-border-default)',
            color: 'var(--mds-color-text-secondary)',
          }}
        >
          ⌘K
        </kbd>{' '}
        to focus
      </p>
    </form>
  );
}
