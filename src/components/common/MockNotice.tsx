import { FlaskConical } from 'lucide-react';

/** Mock API 사용 중임을 하객/개발자에게 명확히 표시 */
export function MockNotice({ isMock }: { isMock: boolean }) {
  if (!isMock) return null;
  return (
    <p className="mx-auto mt-3 flex w-fit items-center gap-1.5 rounded-full border border-dashed border-gold/70 px-3 py-1 text-[11px] text-ink-soft">
      <FlaskConical size={12} strokeWidth={1.5} />
      체험 모드 · 입력 내용은 실제로 전달되지 않습니다
    </p>
  );
}
