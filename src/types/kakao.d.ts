/* 사용하는 범위만 최소로 선언한 Kakao SDK 타입 */
export {};

declare global {
  interface KakaoLatLng {
    getLat(): number;
    getLng(): number;
  }
  interface KakaoMap {
    setCenter(latlng: KakaoLatLng): void;
    getLevel(): number;
    setLevel(level: number, options?: { animate?: boolean }): void;
    setDraggable(draggable: boolean): void;
    setZoomable(zoomable: boolean): void;
    relayout(): void;
  }
  interface KakaoMapsNamespace {
    load(cb: () => void): void;
    LatLng: new (lat: number, lng: number) => KakaoLatLng;
    Map: new (el: HTMLElement, options: { center: KakaoLatLng; level: number; draggable?: boolean; scrollwheel?: boolean; disableDoubleClickZoom?: boolean }) => KakaoMap;
    Marker: new (options: { position: KakaoLatLng; map?: KakaoMap; image?: unknown }) => { setMap(map: KakaoMap | null): void };
    services: {
      Status: { OK: string; ZERO_RESULT: string; ERROR: string };
      Geocoder: new () => { addressSearch(query: string, cb: (result: { x: string; y: string }[], status: string) => void): void };
      Places: new () => { keywordSearch(query: string, cb: (result: { x: string; y: string }[], status: string) => void): void };
    };
    CustomOverlay: new (options: { position: KakaoLatLng; content: HTMLElement | string; yAnchor?: number; map?: KakaoMap }) => { setMap(map: KakaoMap | null): void };
  }
  interface KakaoSdk {
    init(key: string): void;
    isInitialized(): boolean;
    Share: {
      sendDefault(settings: Record<string, unknown>): void;
    };
  }
  interface Window {
    kakao?: { maps: KakaoMapsNamespace };
    Kakao?: KakaoSdk;
  }
}
