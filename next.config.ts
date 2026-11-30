import type { NextConfig } from 'next';
import createMDX from '@next/mdx';

const nextConfig: NextConfig = {
  // MDX 파일을 페이지로 사용할 수 있도록 설정
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
  transpilePackages: ['@mindulle/ui', '@mindulle/tokens'],

  // 이미지 최적화
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },

  async redirects() {
    return [
      // 블로그 목록과 아티클을 정원(/notes)으로 통합한다 (라운드 4 IA)
      // /about은 폐지하고 홈으로 흡수한다 (라운드 5 정리)
      { source: '/about', destination: '/', permanent: true },
      { source: '/blog', destination: '/notes', permanent: true },
      { source: '/blog/:slug', destination: '/notes/:slug', permanent: true },
      {
        source: '/design-system',
        destination: 'https://design.sonagi.space',
        permanent: false,
      },
    ];
  },
};

const withMDX = createMDX({
  options: {
    remarkPlugins: [['remark-gfm', {}]],
    rehypePlugins: [['rehype-highlight', {}]],
  },
});

export default withMDX(nextConfig);
