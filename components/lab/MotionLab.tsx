'use client';

import { useCallback, useMemo, useRef, useState } from 'react';

type Point = { x: number; y: number };

const PRESETS: { label: string; p1: Point; p2: Point; note: string }[] = [
  {
    label: 'GOLDEN SNAP · 토큰',
    p1: { x: 0.15, y: 0.85 },
    p2: { x: 0.35, y: 1 },
    note: 'globals.css의 --mds-ease-golden-snap',
  },
  {
    label: 'GOLDEN SNAP · 그래프',
    p1: { x: 0.16, y: 1 },
    p2: { x: 0.3, y: 1 },
    note: 'visual_consistency 크리틱이 기준으로 쓰는 값',
  },
  {
    label: 'EASE DEFAULT',
    p1: { x: 0.4, y: 0 },
    p2: { x: 0.2, y: 1 },
    note: '--mds-ease-default',
  },
  {
    label: 'EASE OUT',
    p1: { x: 0, y: 0 },
    p2: { x: 0.2, y: 1 },
    note: '--mds-ease-out',
  },
  {
    label: 'LINEAR',
    p1: { x: 0, y: 0 },
    p2: { x: 1, y: 1 },
    note: '등속. 지면에서는 쓰지 않는다',
  },
];

const PAD = 14;
const SIZE = 260;
const SPAN = SIZE - PAD * 2;

const toSvg = (p: Point) => ({
  cx: PAD + p.x * SPAN,
  cy: SIZE - PAD - p.y * SPAN,
});

const fromSvg = (cx: number, cy: number): Point => ({
  x: Math.min(1, Math.max(0, (cx - PAD) / SPAN)),
  y: Math.min(1.4, Math.max(-0.4, (SIZE - PAD - cy) / SPAN)),
});

const clamp = (p: Point): Point => ({
  x: Math.min(1, Math.max(0, p.x)),
  y: Math.min(1.4, Math.max(-0.4, p.y)),
});

const round = (n: number) => Math.round(n * 100) / 100;

export function MotionLab() {
  const [p1, setP1] = useState<Point>(PRESETS[0].p1);
  const [p2, setP2] = useState<Point>(PRESETS[0].p2);
  const [duration, setDuration] = useState(150);
  const [playing, setPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const dragRef = useRef<'p1' | 'p2' | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const bezier = `cubic-bezier(${round(p1.x)}, ${round(p1.y)}, ${round(p2.x)}, ${round(p2.y)})`;
  const easing = useMemo(() => bezier, [bezier]);

  const play = useCallback(() => {
    setPlaying(false);
    window.setTimeout(() => setPlaying(true), 20);
    window.setTimeout(() => setPlaying(false), duration + 900);
  }, [duration]);

  const onPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const cx = ((event.clientX - rect.left) / rect.width) * SIZE;
    const cy = ((event.clientY - rect.top) / rect.height) * SIZE;
    const next = clamp(fromSvg(cx, cy));
    if (dragRef.current === 'p1') setP1(next);
    else setP2(next);
  };

  const a = toSvg(p1);
  const b = toSvg(p2);
  const start = toSvg({ x: 0, y: 0 });
  const end = toSvg({ x: 1, y: 1 });

  const css = `transition: transform ${duration}ms ${easing};`;

  return (
    <div className="grid gap-10 lg:grid-cols-3">
      {/* 커브 그래프 */}
      <div className="lg:col-span-1">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="w-full touch-none select-none"
          style={{ maxWidth: 280 }}
          onPointerMove={onPointerMove}
          onPointerUp={() => {
            dragRef.current = null;
          }}
          onPointerLeave={() => {
            dragRef.current = null;
          }}
          aria-label="이징 커브 편집기"
        >
          <rect
            x={PAD}
            y={PAD}
            width={SPAN}
            height={SPAN}
            fill="none"
            stroke="var(--mds-color-border-subtle)"
          />
          <line
            x1={PAD}
            y1={SIZE - PAD}
            x2={SIZE - PAD}
            y2={PAD}
            stroke="var(--mds-color-border-subtle)"
            strokeDasharray="3 4"
          />
          <line
            x1={start.cx}
            y1={start.cy}
            x2={a.cx}
            y2={a.cy}
            stroke="var(--mds-color-brand-primary-hover)"
            strokeWidth={1}
          />
          <line
            x1={end.cx}
            y1={end.cy}
            x2={b.cx}
            y2={b.cy}
            stroke="var(--mds-color-brand-primary-hover)"
            strokeWidth={1}
          />
          <path
            d={`M ${start.cx} ${start.cy} C ${a.cx} ${a.cy}, ${b.cx} ${b.cy}, ${end.cx} ${end.cy}`}
            fill="none"
            stroke="var(--mds-color-text-primary)"
            strokeWidth={2}
          />
          {[a, b].map((h, i) => (
            <circle
              key={i}
              cx={h.cx}
              cy={h.cy}
              r={7}
              fill="var(--mds-color-bg-base)"
              stroke="var(--mds-color-brand-primary-hover)"
              strokeWidth={2}
              className="cursor-grab"
              onPointerDown={(e) => {
                e.preventDefault();
                dragRef.current = i === 0 ? 'p1' : 'p2';
              }}
            />
          ))}
        </svg>

        <p
          className="mt-2 font-mono text-xs break-all"
          style={{ color: 'var(--mds-color-text-secondary)' }}
        >
          {easing}
        </p>

        <div className="mt-3 grid grid-cols-4 gap-2">
          {(
            [
              ['P1X', p1.x, (v: number) => setP1(clamp({ ...p1, x: v }))],
              ['P1Y', p1.y, (v: number) => setP1(clamp({ ...p1, y: v }))],
              ['P2X', p2.x, (v: number) => setP2(clamp({ ...p2, x: v }))],
              ['P2Y', p2.y, (v: number) => setP2(clamp({ ...p2, y: v }))],
            ] as const
          ).map(([label, value, set]) => (
            <label key={label} className="block">
              <span
                className="font-mono text-xs"
                style={{ color: 'var(--mds-color-text-muted)' }}
              >
                {label}
              </span>
              <input
                type="number"
                step={0.01}
                value={round(value)}
                onChange={(e) => set(Number(e.target.value))}
                className="mt-1 w-full min-h-11 border px-1 font-mono text-xs"
                style={{
                  borderColor: 'var(--mds-color-border-default)',
                  backgroundColor: 'var(--mds-color-bg-base)',
                  color: 'var(--mds-color-text-primary)',
                }}
              />
            </label>
          ))}
        </div>
      </div>

      {/* 컨트롤 + 샘플 */}
      <div className="space-y-8 lg:col-span-2">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setP1(preset.p1);
                setP2(preset.p2);
              }}
              className="min-h-11 border px-3 font-mono text-xs uppercase transition-colors"
              style={{
                borderColor:
                  p1.x === preset.p1.x && p2.x === preset.p2.x
                    ? 'var(--mds-color-brand-primary-hover)'
                    : 'var(--mds-color-border-default)',
                color: 'var(--mds-color-text-secondary)',
              }}
              title={preset.note}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <label className="block">
          <span
            className="font-mono text-xs uppercase"
            style={{ color: 'var(--mds-color-text-secondary)' }}
          >
            DURATION · {duration}ms
          </span>
          <input
            type="range"
            min={80}
            max={400}
            step={10}
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="mt-2 w-full"
            style={{
              accentColor: 'var(--mds-color-brand-primary-hover)',
              height: 44,
            }}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-3">
          {/* 링크 밑줄 */}
          <button
            type="button"
            onClick={play}
            className="border p-4 text-left"
            style={{ borderColor: 'var(--mds-color-border-subtle)' }}
          >
            <span
              className="font-mono text-xs uppercase"
              style={{ color: 'var(--mds-color-text-muted)' }}
            >
              LINK
            </span>
            <span
              className="mt-2 block font-serif text-lg"
              style={{ color: 'var(--mds-color-text-primary)' }}
            >
              사유의 정원
            </span>
            <span
              className="mt-1 block h-px origin-left"
              style={{
                backgroundColor: 'var(--mds-color-brand-primary-hover)',
                transform: playing ? 'scaleX(1)' : 'scaleX(0)',
                transitionProperty: 'transform',
                transitionDuration: `${duration}ms`,
                transitionTimingFunction: easing,
              }}
            />
          </button>

          {/* 카드 */}
          <button
            type="button"
            onClick={play}
            className="border p-4 text-left"
            style={{
              borderColor: 'var(--mds-color-border-subtle)',
              transform: playing ? 'translateY(-6px)' : 'translateY(0)',
              transitionProperty: 'transform',
              transitionDuration: `${duration}ms`,
              transitionTimingFunction: easing,
            }}
          >
            <span
              className="font-mono text-xs uppercase"
              style={{ color: 'var(--mds-color-text-muted)' }}
            >
              CARD
            </span>
            <span
              className="mt-2 block font-serif text-lg"
              style={{ color: 'var(--mds-color-text-primary)' }}
            >
              지면 한 장
            </span>
          </button>

          {/* 패널 */}
          <button
            type="button"
            onClick={play}
            className="border p-4 text-left"
            style={{ borderColor: 'var(--mds-color-border-subtle)' }}
          >
            <span
              className="font-mono text-xs uppercase"
              style={{ color: 'var(--mds-color-text-muted)' }}
            >
              PANEL
            </span>
            <span
              className="mt-2 block font-serif text-lg"
              style={{
                color: playing
                  ? 'var(--mds-color-text-primary)'
                  : 'var(--mds-color-text-muted)',
                opacity: playing ? 1 : 0.55,
                transform: playing ? 'translateY(0)' : 'translateY(6px)',
                transitionProperty: 'opacity, transform',
                transitionDuration: `${duration}ms`,
                transitionTimingFunction: easing,
              }}
            >
              {playing ? '피어나는 문장' : '재생을 눌러 비교'}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={play}
            className="min-h-11 border px-4 font-mono text-xs uppercase"
            style={{
              borderColor: 'var(--mds-color-text-primary)',
              color: 'var(--mds-color-text-primary)',
            }}
          >
            재생
          </button>
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(css);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1500);
            }}
            className="min-h-11 border px-4 font-mono text-xs uppercase"
            style={{
              borderColor: 'var(--mds-color-border-default)',
              color: 'var(--mds-color-text-secondary)',
            }}
          >
            {copied ? '복사됨' : 'CSS 복사'}
          </button>
          <code
            className="font-mono text-xs break-all"
            style={{ color: 'var(--mds-color-text-muted)' }}
          >
            {css}
          </code>
        </div>
      </div>
    </div>
  );
}
