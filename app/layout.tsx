import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { getAllNotes } from '@/lib/notes';
import { getAllSeries, SERIES_EDITORIAL_META } from '@/lib/series';
import type {
  SearchModalNoteItem,
  SearchModalSeriesItem,
} from '@/components/blog/SearchModal';
import { THEME_INIT_SCRIPT } from '@/lib/theme';
import { VIEW_TRANSITION_INIT_SCRIPT } from '@/lib/view-transition';
import { GoogleAnalytics } from '@next/third-parties/google';
import { Toaster } from 'sonner';

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'https://blog.sonagi.space'
  ),
  title: {
    default: '민들레 발행지 • Mindulle Journal',
    template: '%s | 민들레 발행지',
  },
  description:
    '민들레 디자인 시스템(ED. 06 · MDS)으로 조판한 특집호(Special Issues) 에디토리얼 저널 — 디자인 시스템, 모션 문법, UI 엔지니어링 기록을 발행합니다.',
  keywords: [
    '민들레발행지',
    'Mindulle Journal',
    'Special Issues',
    'Next.js',
    '소나기',
    '디자인시스템',
    'MDS',
    'UI엔지니어링',
  ],
  authors: [{ name: 'Mindulle', url: 'https://blog.sonagi.space' }],
  icons: {
    icon: [
      { url: '/favicon.ico?v=5', sizes: '16x16 32x32 48x48 64x64' },
      { url: '/favicon.svg?v=5', type: 'image/svg+xml' },
      { url: '/icon?v=5', type: 'image/png', sizes: '32x32' },
    ],
    apple: [{ url: '/apple-icon.png?v=5', sizes: '180x180' }],
  },
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    url: 'https://blog.sonagi.space',
    siteName: '민들레 발행지 • Mindulle Journal',
    title: '민들레 발행지 • Mindulle Journal',
    description:
      '민들레 디자인 시스템(ED. 06 · MDS)으로 조판한 특집호(Special Issues) 에디토리얼 저널입니다.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: '민들레 발행지 대표 이미지',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: '민들레 발행지 • Mindulle Journal',
    description:
      '민들레 디자인 시스템(ED. 06 · MDS)으로 조판한 특집호(Special Issues) 에디토리얼 저널입니다.',
    images: ['/og-image.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  const publishedNotes = getAllNotes().filter((note) => note.published);
  const seriesSlugs = publishedNotes
    .filter((note) => Boolean(note.series?.trim()))
    .map((note) => note.slug);
  const searchNotes: SearchModalNoteItem[] = publishedNotes.map((note) => ({
    slug: note.slug,
    title: note.title,
    excerpt: note.excerpt || '',
    series: note.series || undefined,
    issueNumber: note.series
      ? SERIES_EDITORIAL_META[note.series]?.issueNumber
      : undefined,
    seriesOrder: note.seriesOrder,
    tags: note.tags || [],
    category: note.category || undefined,
  }));
  const searchSeries: SearchModalSeriesItem[] = getAllSeries().map((item) => ({
    series: item.series,
    issueNumber: item.issueNumber,
    subtitle: item.subtitle,
    total: item.total,
  }));

  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          dangerouslySetInnerHTML={{ __html: VIEW_TRANSITION_INIT_SCRIPT }}
        />
      </head>
      <body className="antialiased">
        <span className="mds-vt-hairline" aria-hidden="true" />
        <div className="flex flex-col min-h-screen">
          <Header
            seriesSlugs={seriesSlugs}
            searchNotes={searchNotes}
            searchSeries={searchSeries}
          />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
        <Toaster position="top-center" />
        {gaId && <GoogleAnalytics gaId={gaId} />}
      </body>
    </html>
  );
}
