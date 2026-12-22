import fs from 'fs';
import path from 'path';
import React from 'react';

export type BotanicalAssetName =
  | 'garden-botanical-etching'
  | 'motif-sprout'
  | 'motif-clock'
  | 'motif-pappus';

interface ParsedSvg {
  viewBox: string;
  innerMarkup: string;
}

const svgCache = new Map<BotanicalAssetName, ParsedSvg>();

function loadBotanicalSvg(name: BotanicalAssetName): ParsedSvg {
  const cached = svgCache.get(name);
  if (cached) return cached;

  const filePath = path.join(
    process.cwd(),
    'public',
    'botanical',
    `${name}.svg`
  );
  const raw = fs.readFileSync(filePath, 'utf8');

  const viewBoxMatch = raw.match(/viewBox="([^"]+)"/);
  const widthMatch = raw.match(/width="(\d+(?:\.\d+)?)"/);
  const heightMatch = raw.match(/height="(\d+(?:\.\d+)?)"/);
  const viewBox =
    viewBoxMatch?.[1] ||
    (widthMatch && heightMatch ? `0 0 ${widthMatch[1]} ${heightMatch[1]}` : '0 0 100 100');

  const innerMatch = raw.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
  const innerMarkup = innerMatch ? innerMatch[1].trim() : '';

  const parsed: ParsedSvg = { viewBox, innerMarkup };
  svgCache.set(name, parsed);
  return parsed;
}

export interface BotanicalEtchingProps {
  name: BotanicalAssetName;
  className?: string;
  style?: React.CSSProperties;
  ariaLabel?: string;
  ariaHidden?: boolean;
  motifRole?: string;
}

/**
 * BotanicalEtching
 *
 * `public/botanical/*.svg` 목판화 선화를 서버에서 인라인 SVG로 렌더링한다.
 * `currentColor`를 그대로 상속하므로 Paper Light / Night Ink 읽기 모드에 자연스럽게 적응한다.
 */
export function BotanicalEtching({
  name,
  className = '',
  style,
  ariaLabel,
  ariaHidden = false,
  motifRole = 'figure',
}: BotanicalEtchingProps) {
  const { viewBox, innerMarkup } = loadBotanicalSvg(name);

  return (
    <svg
      data-motif={motifRole}
      viewBox={viewBox}
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
      role={ariaHidden ? undefined : 'img'}
      aria-label={ariaHidden ? undefined : ariaLabel}
      aria-hidden={ariaHidden || undefined}
      focusable="false"
      className={className}
      style={style}
      dangerouslySetInnerHTML={{ __html: innerMarkup }}
    />
  );
}

export interface BotanicalSpecimenFigureProps {
  className?: string;
}

/**
 * BotanicalSpecimenFigure
 *
 * 1면 우측 칼럼의 보태니컬 도판(FIG. 01).
 * 3단계 민들레 목판화(로제트 싹 · 홀씨 송이 · 흩어지는 갓털)를 아카이브 도판 형식으로 보여준다.
 */
export function BotanicalSpecimenFigure({
  className = '',
}: BotanicalSpecimenFigureProps) {
  return (
    <figure className={`w-full flex flex-col items-center ${className}`}>
      <div
        className="w-full border p-4 sm:p-5 flex items-center justify-center"
        style={{
          borderColor: 'var(--mds-color-border-default)',
          backgroundColor: 'var(--mds-color-bg-surface)',
          color: 'var(--mds-color-text-primary)',
        }}
      >
        <BotanicalEtching
          name="garden-botanical-etching"
          motifRole="figure"
          ariaLabel="민들레 3단계 보태니컬 목판화 도판 — 로제트 싹, 홀씨 송이, 바람에 흩어지는 씨앗"
          className="w-full h-auto block select-none"
          style={{
            maxWidth: '300px',
            opacity: 0.92,
          }}
        />
      </div>
      <figcaption className="w-full mt-2.5 flex items-baseline justify-between gap-2 font-mono text-xs uppercase">
        <span
          className="font-semibold"
          style={{
            color: 'var(--mds-color-text-secondary)',
            letterSpacing: '0.14em',
          }}
        >
          FIG. 01 — SEED DISPERSAL
        </span>
        <span
          style={{
            color: 'var(--mds-color-text-secondary)',
            letterSpacing: '0.1em',
          }}
        >
          TARAXACUM
        </span>
      </figcaption>
    </figure>
  );
}

export interface BotanicalColophonOrnamentProps {
  variant: 'pappus' | 'sprout' | 'clock';
  className?: string;
  width?: number;
}

/**
 * BotanicalColophonOrnament
 *
 * 섹션 경계 및 판권(Colophon) 영역에 놓이는 단색 보태니컬 목판화 장식.
 */
export function BotanicalColophonOrnament({
  variant,
  className = '',
  width = 56,
}: BotanicalColophonOrnamentProps) {
  const assetMap: Record<BotanicalColophonOrnamentProps['variant'], BotanicalAssetName> = {
    pappus: 'motif-pappus',
    sprout: 'motif-sprout',
    clock: 'motif-clock',
  };

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ color: 'var(--mds-color-text-secondary)' }}
      aria-hidden="true"
    >
      <BotanicalEtching
        name={assetMap[variant]}
        motifRole="ornament"
        ariaHidden
        className="h-auto block"
        style={{ width: `${width}px`, opacity: 0.85 }}
      />
    </span>
  );
}
