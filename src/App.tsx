import { ToastProvider } from './components/common/Toast';
import { BgmProvider } from './hooks/useBgm';
import { WeddingInvitation } from './pages/WeddingInvitation';

export default function App() {
  return (
    <ToastProvider>
      <BgmProvider>
        <WeddingInvitation />
      </BgmProvider>
    </ToastProvider>
  );
}
