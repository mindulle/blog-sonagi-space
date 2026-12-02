'use client';

import { useEffect, useRef, useState } from 'react';
import { Button, MobileHeader, TopBar } from '@mindulle/ui';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search } from 'lucide-react';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Logo } from '@/components/ui/Logo';

const navigation = [
  { name: '기록', href: '/notes' },
  { name: '연재', href: '/series' },
  { name: '프로젝트', href: '/projects' },
];

const translucentSurfaceStyle = {
  backgroundColor:
    'color-mix(in srgb, var(--mds-color-bg-surface) 96%, transparent)',
  borderBottom: 'var(--mds-border-thin) solid var(--mds-color-border-default)',
};

export function Header() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileHeaderRef = useRef<HTMLDivElement>(null);

  const menuLabel = isMobileMenuOpen ? '메뉴 닫기' : '메뉴 열기';

  const isRouteActive = (href: string) =>
    pathname === href || (pathname?.startsWith(href) && href !== '/');

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMobileMenuOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (
        mobileHeaderRef.current &&
        !mobileHeaderRef.current.contains(event.target as Node)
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

  const brand = (
    <Link
      href="/"
      onClick={() => setIsMobileMenuOpen(false)}
      className="flex items-center min-h-11 transition-opacity hover:opacity-80 text-text-primary"
    >
      <Logo height={28} />
    </Link>
  );

  const searchButton = (
    <Link href="/search" onClick={() => setIsMobileMenuOpen(false)}>
      <Button
        variant="secondary"
        aria-label="Search"
        className="!p-2 min-w-11 min-h-11 flex items-center justify-center text-text-secondary hover:text-text-primary bg-transparent border-transparent"
      >
        <Search size={20} />
      </Button>
    </Link>
  );

  const desktopActions = (
    <div className="flex items-center gap-2">
      {searchButton}
      <ThemeToggle />
    </div>
  );

  const mobileActions = (
    <div className="flex items-center gap-2">{searchButton}</div>
  );

  const desktopNav = (
    <>
      {navigation.map((item) => {
        const isActive = isRouteActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? 'page' : undefined}
            className="inline-flex items-center justify-center min-h-11 min-w-11 px-2 text-[15px] font-medium transition-colors hover:opacity-80"
            style={{
              color: isActive
                ? 'var(--mds-color-text-primary)'
                : 'var(--mds-color-text-secondary)',
            }}
          >
            {item.name}
          </Link>
        );
      })}
    </>
  );

  return (
    <>
      <TopBar
        sticky
        brand={brand}
        nav={desktopNav}
        actions={desktopActions}
        className="!hidden md:!flex z-50 transition-colors"
        style={translucentSurfaceStyle}
      />

      <div ref={mobileHeaderRef} className="md:hidden sticky top-0 z-50 w-full">
        <MobileHeader
          title={brand}
          onMenuClick={() => setIsMobileMenuOpen((prev) => !prev)}
          menuLabel={menuLabel}
          menuExpanded={isMobileMenuOpen}
          actions={mobileActions}
          className="backdrop-blur-md transition-colors"
          style={translucentSurfaceStyle}
        />

        {/* 신문 지면의 목차처럼 — 괘선, 번호, 불투명 뉴스프린트 */}
        <div
          data-state={isMobileMenuOpen ? 'in' : 'out'}
          aria-hidden={!isMobileMenuOpen}
          inert={!isMobileMenuOpen}
          className={`absolute top-full left-0 w-full mds-fade ${
            isMobileMenuOpen ? '' : 'pointer-events-none'
          }`}
          style={{
            backgroundColor: 'var(--mds-color-bg-base)',
            borderBottom:
              'var(--mds-border-thin) solid var(--mds-color-border-default)',
          }}
        >
          <nav aria-label="모바일 메뉴" className="px-5 py-1">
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

          <div className="px-5 pb-5">
            <div
              className="flex items-center justify-between border-t pt-4"
              style={{ borderColor: 'var(--mds-color-border-subtle)' }}
            >
              <span
                className="font-mono text-xs uppercase tracking-widest"
                style={{ color: 'var(--mds-color-text-muted)' }}
              >
                지면 · Edition
              </span>
              <ThemeToggle />
            </div>
            <p
              className="mt-4 font-mono text-xs uppercase tracking-widest"
              style={{ color: 'var(--mds-color-text-muted)' }}
            >
              MINDULLE GARDEN · DIGITAL EDITION
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
