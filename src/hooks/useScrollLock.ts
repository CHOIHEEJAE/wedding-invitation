import { useEffect } from 'react';

/**
 * 모달 열림 시 배경 스크롤 잠금.
 * iOS Safari 는 overflow:hidden 만으로는 body 스크롤이 막히지 않아 position:fixed 방식을 사용한다.
 * 모달이 중첩돼도 안전하도록 잠금 횟수를 센다.
 */
let lockCount = 0;
let savedScrollY = 0;

function lock() {
  if (lockCount++ > 0) return;
  savedScrollY = window.scrollY;
  const b = document.body.style;
  b.position = 'fixed';
  b.top = `-${savedScrollY}px`;
  b.left = '0';
  b.right = '0';
  b.width = '100%';
  b.overflow = 'hidden';
}

function unlock() {
  if (--lockCount > 0) return;
  lockCount = 0;
  const b = document.body.style;
  b.position = '';
  b.top = '';
  b.left = '';
  b.right = '';
  b.width = '';
  b.overflow = '';
  const html = document.documentElement;
  const prev = html.style.scrollBehavior;
  html.style.scrollBehavior = 'auto';
  window.scrollTo(0, savedScrollY);
  html.style.scrollBehavior = prev;
}

export function useScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    lock();
    return unlock;
  }, [active]);
}
