/// <reference types="vitest/config" />
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';
import { weddingConfig } from './src/config/wedding.config';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * 공유 메타데이터(OG)는 크롤러가 JS를 실행하지 않으므로 HTML에 정적으로 들어가야 한다.
 * wedding.config.ts 를 단일 원본으로 삼아 빌드 시점에 index.html 로 주입한다.
 * 배포 후에는 Worker(worker/page.ts)가 관리자에서 바꾼 문구·썸네일 버전으로 다시 덮어쓴다.
 */
function weddingMetaPlugin(siteUrl: string): Plugin {
  return {
    name: 'wedding-meta',
    transformIndexHtml(html) {
      const { share } = weddingConfig;
      const base = (share.siteUrl || siteUrl || '').replace(/\/?$/, '/');
      const image = base !== '/' ? new URL(share.image, base).toString() : share.image;
      const tags = [
        `<title>${escapeHtml(share.title)}</title>`,
        `<meta name="description" content="${escapeHtml(share.description)}" />`,
        // 개인정보(연락처·계좌)가 포함된 페이지이므로 검색엔진 색인을 막는다.
        `<meta name="robots" content="noindex, nofollow, noarchive" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:title" content="${escapeHtml(share.title)}" />`,
        `<meta property="og:description" content="${escapeHtml(share.description)}" />`,
        `<meta property="og:image" content="${escapeHtml(image)}" />`,
        `<meta property="og:image:width" content="1200" />`,
        `<meta property="og:image:height" content="630" />`,
        base !== '/' ? `<meta property="og:url" content="${escapeHtml(base)}" />` : '',
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:title" content="${escapeHtml(share.title)}" />`,
        `<meta name="twitter:description" content="${escapeHtml(share.description)}" />`,
        `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
      ].filter(Boolean);
      return html.replace('<!--wedding-meta-->', tags.join('\n    '));
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    base: env.VITE_BASE_PATH || './',
    plugins: [react(), tailwindcss(), weddingMetaPlugin(env.VITE_SITE_URL || '')],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    build: {
      target: 'es2019',
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom'],
            motion: ['framer-motion'],
            swiper: ['swiper'],
          },
        },
      },
    },
    test: {
      environment: 'jsdom',
      include: ['src/**/*.test.ts'],
    },
  };
});
