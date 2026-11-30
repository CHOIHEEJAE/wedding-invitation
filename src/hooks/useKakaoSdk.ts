import { env } from '../config/env';
import { loadScript } from '../utils/loadScript';

/** 카카오 지도 SDK (autoload=false → kakao.maps.load 로 수동 초기화) */
export async function loadKakaoMaps(): Promise<KakaoMapsNamespace> {
  if (!env.kakaoJsKey) throw new Error('KAKAO_KEY_MISSING');
  await loadScript(`https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(env.kakaoJsKey)}&autoload=false`);
  const maps = window.kakao?.maps;
  if (!maps) throw new Error('KAKAO_MAPS_UNAVAILABLE');
  await new Promise<void>((resolve) => maps.load(resolve));
  return maps;
}

/** 카카오 JavaScript SDK (공유) */
export async function loadKakaoShare(): Promise<KakaoSdk> {
  if (!env.kakaoJsKey) throw new Error('KAKAO_KEY_MISSING');
  await loadScript('https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js');
  const Kakao = window.Kakao;
  if (!Kakao) throw new Error('KAKAO_SDK_UNAVAILABLE');
  if (!Kakao.isInitialized()) Kakao.init(env.kakaoJsKey);
  return Kakao;
}
