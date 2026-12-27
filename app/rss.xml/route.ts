import RSS from 'rss';
import { getAllNotes } from '@/lib/notes';

export async function GET() {
  const baseUrl = 'https://blog.sonagi.space';
  const notes = getAllNotes().filter((n) => n.published);

  const feed = new RSS({
    title: '민들레 발행지 • Mindulle Journal',
    description:
      '민들레 디자인 시스템(ED. 06 · MDS)으로 조판한 특집호(Special Issues) 에디토리얼 저널입니다.',
    site_url: baseUrl,
    feed_url: `${baseUrl}/rss.xml`,
    language: 'ko-KR',
    image_url: `${baseUrl}/og-image.png`,
    pubDate: new Date(),
    copyright: `All rights reserved ${new Date().getFullYear()}, Mindulle Journal`,
  });

  notes.forEach((note) => {
    feed.item({
      title: note.title,
      description: note.excerpt || '',
      url: `${baseUrl}/notes/${note.slug}`,
      date: note.publishedDate || note.created || new Date(),
      author: 'Mindulle',
      categories: [note.category, ...(note.tags || [])].filter(
        Boolean
      ) as string[],
    });
  });

  return new Response(feed.xml({ indent: true }), {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
}
