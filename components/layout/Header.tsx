'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Search, X } from 'lucide-react';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import {
  SearchModal,
  isSearchShortcutEditableTarget,
  type SearchModalNoteItem,
  type SearchModalSeriesItem,
} from '@/components/blog/SearchModal';
import { Logo } from '@/components/ui/Logo';

const navigation = [
  { name: '기록', href: '/notes' },
  { name: '연재', href: '/series' },
  { name: '프로젝트', href: '/projects' },
];

export interface HeaderProps {
  seriesSlugs?: string[];
  searchNotes?: SearchModalNoteItem[];
  searchSeries?: SearchModalSeriesItem[];
  onSearchNavigate?: (href: string) => void;
}

export function Header({
  seriesSlugs = [],
  searchNotes = [],
  searchSeries = [],
  onSearchNavigate,
}: HeaderProps) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const searchTriggerRef = useRef<HTMLButtonElement>(null);

  const menuLabel = isMobileMenuOpen ? '메뉴 닫기' : '메뉴 열기';

  const noteSlug = useMemo(() => {
    if (!pathname || !pathname.startsWith('/notes/')) return null;
    const raw = pathname.slice('/notes/'.length).replace(/\/+$/, '');
    if (!raw || raw.includes('/')) return null;
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  }, [pathname]);

  const isSerializedNoteRoute = useMemo(
    () => Boolean(noteSlug && seriesSlugs.includes(noteSlug)),
    [noteSlug, seriesSlugs]
  );

  const isRouteActive = (href: string) => {
    if (href === '/series') {
      return (
        pathname === '/series' ||
        Boolean(pathname?.startsWith('/series/')) ||
        isSerializedNoteRoute
      );
    }
    if (href === '/notes') {
      if (isSerializedNoteRoute) return false;
      return pathname === '/notes' || Boolean(pathname?.startsWith('/notes/'));
    }
    return (
      pathname === href ||
      (Boolean(pathname?.startsWith(`${href}/`)) && href !== '/')
    );
  };

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMobileMenuOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const onGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsMobileMenuOpen(false);
        setIsSearchOpen((prev) => !prev);
        return;
      }

      if (
        event.key === '/' &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isSearchOpen &&
        !isSearchShortcutEditableTarget(event.target)
      ) {
        event.preventDefault();
        setIsMobileMenuOpen(false);
        setIsSearchOpen(true);
      }
    };

    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [isSearchOpen]);

  return (
    <>
    <header
      ref={headerRef}
      data-mds-topbar=""
      className="mds-topbar sticky top-0 w-full h-16"
    >
      <div className="mds-topbar__inner mx-auto flex h-full max-w-5xl items-center justify-between gap-2 sm:gap-3 px-3 sm:px-6 lg:px-8">
        {/* Left: THE SINGLE SEED + MINDULLE mark */}
        <Link
          href="/"
          aria-label="민들레 발행지 홈"
          onClick={() => setIsMobileMenuOpen(false)}
          className="mds-topbar__brand inline-flex min-h-11 items-center transition-opacity hover:opacity-80 text-text-primary shrink-0"
        >
          <Logo height={26} />
        </Link>

        {/* Center: Clean 3-Axis Editorial Nav (기록 · 연재 · 프로젝트) */}
        <nav
          aria-label="주요 내비게이션"
          className="hidden md:flex items-center gap-6"
        >
          {navigation.map((item) => {
            const isActive = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className="mds-topbar__nav-link inline-flex items-center justify-center min-h-11 px-1.5 text-sm font-medium transition-colors"
                data-active={isActive ? 'true' : 'false'}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Right: Search Trigger (⌘K / /) + DAY↔NIGHT switch + Mobile Menu */}
        <div className="mds-topbar__actions flex items-center gap-1.5 sm:gap-2.5 md:gap-2 shrink-0">
          <button
            ref={searchTriggerRef}
            type="button"
            onClick={() => {
              setIsMobileMenuOpen(false);
              setIsSearchOpen(true);
            }}
            aria-label="검색 열기 (⌘K 또는 /)"
            title="검색 열기 (⌘K 또는 /)"
            data-search-trigger=""
            className="mds-topbar__icon-btn mds-focus-ring inline-flex items-center justify-center min-h-11 min-w-11 border-2 rounded-sm transition-colors cursor-pointer"
          >
            <Search size={18} strokeWidth={2} aria-hidden="true" />
          </button>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={menuLabel}
            aria-expanded={isMobileMenuOpen}
            className="mds-topbar__icon-btn mds-focus-ring md:hidden inline-flex items-center justify-center min-h-11 min-w-11 border-2 rounded-sm transition-colors cursor-pointer"
          >
            {isMobileMenuOpen ? (
              <X size={18} strokeWidth={2} aria-hidden="true" />
            ) : (
              <Menu size={18} strokeWidth={2} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div
        data-state={isMobileMenuOpen ? 'in' : 'out'}
        aria-hidden={!isMobileMenuOpen}
        inert={!isMobileMenuOpen}
        className={`md:hidden absolute top-full left-0 w-full mds-fade ${
          isMobileMenuOpen ? '' : 'pointer-events-none'
        }`}
        style={{
          backgroundColor: 'var(--mds-color-bg-base)',
          borderBottom: '2px solid var(--mds-color-border-default)',
          zIndex: 'var(--mds-z-dropdown)',
        }}
      >
        <nav aria-label="모바일 메뉴" className="px-5 py-2">
          {navigation.map((item, index) => {
            const isActive = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-baseline gap-3 py-3.5 text-base font-medium transition-colors"
                style={{
                  borderLeft: `2px solid ${
                    isActive
                      ? 'var(--mds-color-brand-primary)'
                      : 'transparent'
                  }`,
                  borderBottom:
                    index < navigation.length - 1
                      ? '1px solid var(--mds-color-border-subtle)'
                      : 'none',
                  paddingLeft: '0.75rem',
                  color: isActive
                    ? 'var(--mds-color-text-primary)'
                    : 'var(--mds-color-text-secondary)',
                }}
              >
                <span
                  className="font-mono text-xs tabular-nums"
                  style={{
                    color: isActive
                      ? 'var(--mds-color-brand-primary)'
                      : 'var(--mds-color-text-muted)',
                  }}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
    <SearchModal
      isOpen={isSearchOpen}
      onClose={() => setIsSearchOpen(false)}
      notes={searchNotes}
      seriesList={searchSeries}
      triggerRef={searchTriggerRef}
      onNavigate={onSearchNavigate}
    />
    </>
  );
}
