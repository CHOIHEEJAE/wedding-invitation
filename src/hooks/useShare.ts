import { useCallback } from 'react';
import { getSiteUrl } from '../config/derived';
import { env } from '../config/env';
import { absoluteUrl } from '../utils/asset';
import { copyText } from '../utils/clipboard';
import { loadKakaoShare } from './useKakaoSdk';
import { useWeddingConfig } from './useWeddingConfig';
import { useToast } from '../components/common/Toast';

export function useShare() {
  const toast = useToast();
  const { share } = useWeddingConfig();
  // 공유 문구·썸네일은 관리자에서 바꾼 값

  const copyLink = useCallback(async () => {
    const ok = await copyText(getSiteUrl());
    toast(ok ? '청첩장 링크가 복사되었습니다.' : '복사에 실패했습니다. 주소창의 링크를 직접 복사해 주세요.');
  }, [toast]);

  const canWebShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const webShare = useCallback(async () => {
    try {
      await navigator.share({ title: share.title, text: share.description, url: getSiteUrl() });
    } catch (e) {
      if ((e as Error).name !== 'AbortError') await copyLink();
    }
  }, [share, copyLink]);

  const kakaoShare = useCallback(async () => {
    if (!env.kakaoJsKey) {
      // 키가 없으면 가능한 대체 수단으로
      if (canWebShare) return webShare();
      return copyLink();
    }
    try {
      const Kakao = await loadKakaoShare();
      const url = getSiteUrl();
      Kakao.Share.sendDefault({
        objectType: 'feed',
        content: {
          title: share.title,
          description: share.description,
          imageUrl: absoluteUrl(share.image, url),
          link: { mobileWebUrl: url, webUrl: url },
        },
        buttons: [{ title: '청첩장 보기', link: { mobileWebUrl: url, webUrl: url } }],
      });
    } catch {
      toast('카카오톡 공유를 불러오지 못했습니다. 링크 복사를 이용해 주세요.');
    }
  }, [share, canWebShare, webShare, copyLink, toast]);

  return { kakaoShare, copyLink, webShare, canWebShare };
}
