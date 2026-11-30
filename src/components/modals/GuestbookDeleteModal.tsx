import { useEffect, useRef, useState } from 'react';
import { ApiError } from '../../api/apiClient';
import { guestbookApi } from '../../api/guestbookApi';
import type { GuestbookEntry } from '../../types/api';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';

interface Props {
  /** 삭제할 글. null 이면 닫힘 */
  entry: GuestbookEntry | null;
  onClose: () => void;
  onDeleted: (id: string) => void;
}

/** 방명록 본인 삭제: 작성 때 정한 비밀번호를 확인한 뒤 서버에서 삭제 */
export function GuestbookDeleteModal({ entry, onClose, onDeleted }: Props) {
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inflight = useRef(false);

  // 다른 글을 열 때마다 입력 초기화
  useEffect(() => {
    setPassword('');
    setError(null);
  }, [entry?.id]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entry || inflight.current) return;
    if (!password) {
      setError('비밀번호를 입력해 주세요.');
      return;
    }
    inflight.current = true;
    setSubmitting(true);
    setError(null);
    try {
      await guestbookApi.remove(entry.id, password);
      onDeleted(entry.id);
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : '삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      inflight.current = false;
      setSubmitting(false);
    }
  };

  return (
    <Modal open={entry !== null} onClose={onClose} title="메시지 삭제" dismissible={!submitting}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <p className="text-[14px] leading-relaxed text-ink-soft">
          <span className="text-ink">{entry?.name}</span> 님이 남긴 메시지를 삭제합니다.
          <br />
          작성할 때 입력한 비밀번호를 입력해 주세요.
        </p>
        <input
          id="gb-delete-password"
          data-autofocus
          type="password"
          value={password}
          maxLength={20}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          aria-label="비밀번호"
          aria-invalid={Boolean(error)}
          className="h-12 w-full rounded-xl border border-hanji-deep bg-white/70 px-4 text-[16px] outline-none focus:border-gold"
          placeholder="비밀번호"
        />
        {error && (
          <p className="rounded-lg bg-crimson/10 px-3 py-2.5 text-center text-[13px] text-crimson" role="alert">
            {error}
          </p>
        )}
        <Button type="submit" variant="primary" block loading={submitting}>
          {submitting ? '삭제 중…' : '삭제하기'}
        </Button>
      </form>
    </Modal>
  );
}
