import { useRef, useState } from 'react';
import { ApiError } from '../../api/apiClient';
import { guestbookApi } from '../../api/guestbookApi';
import type { GuestbookEntry } from '../../types/api';
import { LIMITS, sanitizeText, validateGuestbook } from '../../utils/validation';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

const COOLDOWN_MS = 30_000;
let lastSubmittedAt = 0;

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: (entry: GuestbookEntry) => void;
}

/**
 * 방명록 작성
 * - 클라이언트 검증(길이/필수) + 입력 정리. 실제 방어(XSS·스팸·욕설)는 서버에서 반드시 재검증해야 한다.
 * - 허니팟 필드(website) + 30초 재작성 제한으로 간단한 봇 차단
 * - 출력은 React 텍스트 노드로만 렌더링(dangerouslySetInnerHTML 미사용) → 스크립트 삽입 불가
 */
export function GuestbookWriteModal({ open, onClose, onCreated }: Props) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<{ name?: string; message?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const inflight = useRef(false);

  const reset = () => {
    setName('');
    setMessage('');
    setErrors({});
    setSubmitError(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inflight.current) return;
    const errs = validateGuestbook({ name, message });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (Date.now() - lastSubmittedAt < COOLDOWN_MS) {
      setSubmitError('잠시 후 다시 작성해 주세요.');
      return;
    }
    inflight.current = true;
    setSubmitting(true);
    setSubmitError(null);
    try {
      if (honeypot) {
        // 봇으로 판단: 서버로 보내지 않고 조용히 종료
        onClose();
        return;
      }
      const entry = await guestbookApi.create({ name: sanitizeText(name, LIMITS.name), message: sanitizeText(message, LIMITS.guestbookMessage) });
      lastSubmittedAt = Date.now();
      onCreated(entry);
      reset();
      onClose();
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : '등록에 실패했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      inflight.current = false;
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="축하 메시지 남기기" dismissible={!submitting}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <div>
          <label className="mb-2 block text-[13px] font-medium text-ink" htmlFor="gb-name">
            이름 <span className="text-crimson">*</span>
          </label>
          <input
            id="gb-name"
            data-autofocus
            value={name}
            maxLength={LIMITS.name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            className="h-12 w-full rounded-xl border border-hanji-deep bg-white/70 px-4 text-[16px] outline-none focus:border-gold"
            placeholder="이름을 입력해 주세요"
          />
          {errors.name && <p className="mt-1.5 text-[12px] text-crimson">{errors.name}</p>}
        </div>
        <div>
          <div className="mb-2 flex justify-between">
            <label className="text-[13px] font-medium text-ink" htmlFor="gb-message">
              축하 메시지 <span className="text-crimson">*</span>
            </label>
            <span className="text-[12px] tabular-nums text-ink-soft">
              {message.length}/{LIMITS.guestbookMessage}
            </span>
          </div>
          <textarea
            id="gb-message"
            value={message}
            maxLength={LIMITS.guestbookMessage}
            onChange={(e) => setMessage(e.target.value)}
            rows={5}
            aria-invalid={Boolean(errors.message)}
            className="w-full resize-none rounded-xl border border-hanji-deep bg-white/70 px-4 py-3 text-[16px] leading-relaxed outline-none focus:border-gold"
            placeholder="두 사람에게 축하의 마음을 전해 주세요"
          />
          {errors.message && <p className="mt-1.5 text-[12px] text-crimson">{errors.message}</p>}
        </div>
        {/* 허니팟: 화면/스크린리더에서 숨김 */}
        <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
          </label>
        </div>
        {submitError && (
          <p className="rounded-lg bg-crimson/10 px-3 py-2.5 text-center text-[13px] text-crimson" role="alert">
            {submitError}
          </p>
        )}
        <Button type="submit" variant="primary" block loading={submitting}>
          {submitting ? '등록 중…' : '등록하기'}
        </Button>
      </form>
    </Modal>
  );
}
