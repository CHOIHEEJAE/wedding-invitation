import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { decorationAssets } from './config/decoration.config';
import { asset } from './utils/asset';
import './assets/styles/index.css';

// 한지 배경 경로를 CSS 변수로 주입 (경로는 공통 설정에서만 관리)
document.documentElement.style.setProperty('--deco-hanji-bg', `url("${asset(decorationAssets['hanji-bg'].src)}")`);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
