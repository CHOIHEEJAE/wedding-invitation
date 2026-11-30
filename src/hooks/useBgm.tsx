import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { weddingConfig } from '../config/wedding.config';
import { asset } from '../utils/asset';
import { useToast } from '../components/common/Toast';

interface BgmState {
  playing: boolean;
  toggle: () => void;
}

const BgmContext = createContext<BgmState>({ playing: false, toggle: () => {} });

/**
 * 배경음악: 기본 OFF. 브라우저 자동재생 정책상 사용자 조작(클릭) 이후에만 재생한다.
 * Audio 객체는 처음 켤 때 생성해 초기 로딩 비용을 없앤다.
 */
export function BgmProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const toast = useToast();

  const toggle = useCallback(() => {
    const src = weddingConfig.bgm?.src;
    if (!src) {
      toast('배경음악이 설정되지 않았습니다.');
      return;
    }
    if (!audioRef.current) {
      const audio = new Audio(asset(src));
      audio.loop = true;
      audio.volume = 0.45;
      audio.preload = 'auto';
      audio.addEventListener('pause', () => setPlaying(false));
      audio.addEventListener('play', () => setPlaying(true));
      audioRef.current = audio;
    }
    const audio = audioRef.current;
    if (audio.paused) {
      audio.play().catch(() => {
        setPlaying(false);
        toast('배경음악 파일을 불러오지 못했습니다.');
        audioRef.current = null;
      });
    } else {
      audio.pause();
    }
  }, [toast]);

  // 탭이 백그라운드로 가면 일시정지 (모바일 배터리/예의)
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) audioRef.current?.pause();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      audioRef.current?.pause();
    };
  }, []);

  return <BgmContext.Provider value={{ playing, toggle }}>{children}</BgmContext.Provider>;
}

export const useBgm = () => useContext(BgmContext);
