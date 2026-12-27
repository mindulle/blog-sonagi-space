'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { LocalGraphNeighbor } from '@/lib/relations';

export interface MiniLocalGraphProps {
  currentSlug: string;
  currentTitle: string;
  neighbors: LocalGraphNeighbor[];
}

function truncateLabel(text: string, max = 16): string {
  const clean = text.trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1)}…`;
}

/**
 * Compact 2px Monoline SVG LocalGraph rendered inside the Desktop Right Sticky Rail.
 * - Center node highlighted in brand amber (#9E5A03 DAY / #EAB308 NIGHT)
 * - Neighbor nodes clickable (<Link href="/notes/...">)
 * - Total height <= 220px, calm muted rest state, sharp on hover/focus
 * - Returns null when there are 0 connected published neighbors (no empty box)
 */
export function MiniLocalGraph({
  currentSlug,
  currentTitle,
  neighbors,
}: MiniLocalGraphProps) {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  if (neighbors.length === 0) return null;

  const cx = 110;
  const cy = 72;
  const rx = 74;
  const ry = 46;

  const positioned = neighbors.map((neighbor, idx) => {
    // Deterministic radial orbit starting at top-right (-60deg) for visual balance
    const angle =
      -Math.PI / 3 + (idx * 2 * Math.PI) / Math.max(neighbors.length, 1);
    const x = cx + Math.cos(angle) * rx;
    const y = cy + Math.sin(angle) * ry;
    return {
      ...neighbor,
      index: idx + 1,
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
    };
  });

  const activeNeighbor =
    positioned.find((n) => n.slug === hoveredSlug) ?? null;

  return (
    <section
      aria-label="연결된 기록 관계도"
      data-relations-graph=""
      data-current-slug={currentSlug}
      className="border rounded-sm p-3"
      style={{
        borderColor: 'var(--mds-color-border-default)',
        backgroundColor: 'var(--mds-color-bg-surface)',
      }}
    >
      <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b font-mono text-xs uppercase">
        <span
          className="font-bold"
          style={{
            color: 'var(--mds-color-text-secondary)',
            letterSpacing: '0.16em',
          }}
        >
          RELATIONS
        </span>
        <span
          className="tabular-nums"
          style={{ color: 'var(--mds-color-text-muted)' }}
        >
          {neighbors.length} LINKS
        </span>
      </div>

      {/* 2px Monoline SVG Node-Link Canvas (compact 144px height) */}
      <div
        className="border mb-2"
        style={{
          borderColor: 'var(--mds-color-border-subtle)',
          backgroundColor: 'var(--mds-color-bg-base)',
        }}
      >
        <svg
          viewBox="0 0 220 144"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label={`${currentTitle}의 인접 기록 ${neighbors.length}편 관계도`}
          className="w-full h-auto block"
          style={{ maxHeight: '144px' }}
        >
          {/* Subtle 1px orbit guide */}
          <ellipse
            cx={cx}
            cy={cy}
            rx={rx}
            ry={ry}
            stroke="var(--mds-color-border-subtle)"
            strokeWidth="1"
            strokeDasharray="2 4"
          />

          {/* Connecting edges */}
          {positioned.map((node) => {
            const isHovered = hoveredSlug === node.slug;
            return (
              <line
                key={`edge-${node.slug}`}
                x1={cx}
                y1={cy}
                x2={node.x}
                y2={node.y}
                stroke={
                  isHovered
                    ? 'var(--mds-color-brand-primary)'
                    : 'var(--mds-color-border-default)'
                }
                strokeWidth={isHovered ? '2' : '1.2'}
                strokeDasharray={node.kind === 'series' ? 'none' : '3 3'}
              />
            );
          })}

          {/* Clickable Neighbor Nodes */}
          {positioned.map((node) => {
            const isHovered = hoveredSlug === node.slug;
            return (
              <a
                key={node.slug}
                href={`/notes/${node.slug}`}
                aria-label={`연결 기록: ${node.title}`}
                onMouseEnter={() => setHoveredSlug(node.slug)}
                onMouseLeave={() => setHoveredSlug(null)}
                onFocus={() => setHoveredSlug(node.slug)}
                onBlur={() => setHoveredSlug(null)}
              >
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isHovered ? '11' : '9.5'}
                  fill="var(--mds-color-bg-surface)"
                  stroke={
                    isHovered
                      ? 'var(--mds-color-brand-primary)'
                      : 'var(--mds-color-text-primary)'
                  }
                  strokeWidth="2"
                />
                <text
                  x={node.x}
                  y={node.y + 3}
                  textAnchor="middle"
                  fill={
                    isHovered
                      ? 'var(--mds-color-brand-primary)'
                      : 'var(--mds-color-text-primary)'
                  }
                  fontSize="8.5"
                  fontWeight="700"
                  fontFamily="var(--mds-font-mono, monospace)"
                >
                  {node.index}
                </text>
              </a>
            );
          })}

          {/* Center Current Note Node (Amber Highlight) */}
          <circle
            cx={cx}
            cy={cy}
            r="12"
            stroke="var(--mds-color-brand-primary)"
            strokeWidth="1"
            opacity="0.55"
          />
          <circle
            cx={cx}
            cy={cy}
            r="6"
            fill="var(--mds-color-brand-primary)"
          />
        </svg>
      </div>

      {/* Compact Clickable Neighbor Index (calm muted rest, sharp hover) */}
      <ul className="space-y-1">
        {positioned.map((node) => {
          const isHovered = hoveredSlug === node.slug;
          return (
            <li key={node.slug} className="min-w-0">
              <Link
                href={`/notes/${node.slug}`}
                onMouseEnter={() => setHoveredSlug(node.slug)}
                onMouseLeave={() => setHoveredSlug(null)}
                onFocus={() => setHoveredSlug(node.slug)}
                onBlur={() => setHoveredSlug(null)}
                className="flex items-baseline gap-2 py-0.5 text-xs transition-colors"
                style={{
                  color: isHovered
                    ? 'var(--mds-color-brand-primary)'
                    : 'var(--mds-color-text-secondary)',
                }}
              >
                <span
                  className="font-mono font-bold tabular-nums shrink-0"
                  style={{
                    color: isHovered
                      ? 'var(--mds-color-brand-primary)'
                      : 'var(--mds-color-text-muted)',
                  }}
                >
                  {String(node.index).padStart(2, '0')}
                </span>
                <span className="truncate">
                  {activeNeighbor?.slug === node.slug
                    ? node.title
                    : truncateLabel(node.title, 20)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
