const cache = new Map<string, Promise<void>>();

/** 외부 SDK 스크립트를 한 번만 로드 */
export function loadScript(src: string, id?: string): Promise<void> {
  const cached = cache.get(src);
  if (cached) return cached;
  const promise = new Promise<void>((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src;
    el.async = true;
    if (id) el.id = id;
    el.onload = () => resolve();
    el.onerror = () => {
      cache.delete(src);
      el.remove();
      reject(new Error(`Failed to load ${src}`));
    };
    document.head.appendChild(el);
  });
  cache.set(src, promise);
  return promise;
}
