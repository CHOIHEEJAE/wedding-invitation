import { loadContent, shareImageVersion } from './content';
import type { Env } from './env';

/**
 * 청첩장 HTML(index.html) 을 내보내면서 공유 미리보기(오픈그래프) 태그를 관리자 입력값으로 바꾼다.
 * 카카오톡·페이스북 등 크롤러는 JS 를 실행하지 않으므로 HTML 자체에 들어 있어야 한다. (빌드 때 넣는 기본값: vite.config.ts)
 * 공유썸네일을 올렸으면 og:image 주소에 ?v=버전 을 붙여, 카카오가 페이지를 다시 읽을 때 새 이미지를 받게 한다.
 */
export async function servePage(req: Request, env: Env): Promise<Response> {
  // 조건부 요청(If-None-Match)을 떼고 받는다. 정적 파일 ETag 로 304 가 나가면 바뀐 문구가 브라우저에 안 보이므로
  const res = await env.ASSETS.fetch(new Request(req.url, { method: req.method === 'HEAD' ? 'HEAD' : 'GET' }));
  if (!(res.headers.get('Content-Type') ?? '').includes('text/html')) return res;

  let title: string, description: string, version: string | null;
  try {
    const { content } = await loadContent(env);
    ({ title, description } = content.share);
    version = await shareImageVersion(env);
  } catch (e) {
    console.error(e);
    return res; // DB 문제면 빌드 때 넣은 기본 문구 그대로
  }

  const headers = new Headers(res.headers);
  headers.delete('ETag');
  headers.delete('Content-Length');
  headers.set('Cache-Control', 'no-cache');
  const out = new Response(res.body, { status: res.status, headers });

  const setContent = (value: string) => ({ element: (el: Element) => { el.setAttribute('content', value); } });
  return new HTMLRewriter()
    .on('title', { element: (el) => { el.setInnerContent(title); } })
    .on('meta[name="description"]', setContent(description))
    .on('meta[property="og:title"]', setContent(title))
    .on('meta[property="og:description"]', setContent(description))
    .on('meta[name="twitter:title"]', setContent(title))
    .on('meta[name="twitter:description"]', setContent(description))
    .on('meta[property="og:image"], meta[name="twitter:image"]', {
      element: (el) => {
        const src = el.getAttribute('content');
        if (src && version) el.setAttribute('content', `${src.split('?')[0]}?v=${version}`);
      },
    })
    .transform(out);
}

