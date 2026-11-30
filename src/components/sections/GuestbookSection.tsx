import { AnimatePresence, motion } from 'framer-motion';
import { PenLine, RotateCw, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { guestbookApi } from '../../api/guestbookApi';
import { ApiError } from '../../api/apiClient';
import { weddingConfig } from '../../config/wedding.config';
import { useInViewOnce } from '../../hooks/useInViewOnce';
import type { GuestbookEntry } from '../../types/api';
import { formatShortDate } from '../../utils/date';
import { Button } from '../common/Button';
import { MockNotice } from '../common/MockNotice';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';
import { DecorImage } from '../decorations/DecorImage';
import { useToast } from '../common/Toast';
import { PlumFlower } from '../decorations/PlumBranch';
import { GuestbookDeleteModal } from '../modals/GuestbookDeleteModal';
import { GuestbookWriteModal } from '../modals/GuestbookWriteModal';

const PAGE_SIZE = 4;

function Skeleton() {
  return (
    <div className="space-y-3" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <div key={i} className="animate-pulse rounded-sm border border-hanji-deep bg-hanji-light/70 p-5">
          <div className="h-3 w-20 rounded bg-hanji-deep" />
          <div className="mt-4 h-3 w-full rounded bg-hanji-deep/70" />
          <div className="mt-2 h-3 w-2/3 rounded bg-hanji-deep/70" />
        </div>
      ))}
    </div>
  );
}

/** SECTION 13. 축하 메시지 (방명록) */
export function GuestbookSection() {
  const toast = useToast();
  const [ref, inView] = useInViewOnce<HTMLDivElement>('400px');
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState<'idle' | 'loading' | 'loadingMore' | 'error' | 'ready'>('idle');
  const [error, setError] = useState('');
  const [writeOpen, setWriteOpen] = useState(false);
  const [deleting, setDeleting] = useState<GuestbookEntry | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const load = useCallback(async (nextPage: number) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus(nextPage === 0 ? 'loading' : 'loadingMore');
    try {
      const res = await guestbookApi.list({ page: nextPage, size: PAGE_SIZE }, controller.signal);
      if (controller.signal.aborted) return;
      setEntries((prev) => {
        if (nextPage === 0) return res.items;
        const ids = new Set(prev.map((p) => p.id));
        return [...prev, ...res.items.filter((it) => !ids.has(it.id))];
      });
      setPage(res.page);
      setHasNext(res.hasNext);
      setTotal(res.totalElements);
      setStatus('ready');
    } catch (e) {
      if (controller.signal.aborted) return;
      setError(e instanceof ApiError ? e.message : '메시지를 불러오지 못했습니다.');
      setStatus(nextPage === 0 ? 'error' : 'ready');
      if (nextPage > 0) toast('메시지를 더 불러오지 못했습니다.');
    }
  }, [toast]);

  // 화면 근처에 왔을 때 최초 조회
  useEffect(() => {
    if (inView && status === 'idle') load(0);
  }, [inView, status, load]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const onCreated = (entry: GuestbookEntry) => {
    setEntries((prev) => [entry, ...prev]);
    setTotal((t) => t + 1);
    toast('축하 메시지가 등록되었습니다. 감사합니다!');
  };

  const onDeleted = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    setTotal((t) => Math.max(0, t - 1));
    toast('메시지가 삭제되었습니다.');
  };

  return (
    <Section id="guestbook">
      {/* 해가 기울며 처마 밑 등불이 하나둘 켜진다 */}
      <div aria-hidden="true" className="pointer-events-none absolute left-[2%] top-0 -z-10 h-[clamp(124px,36vw,164px)] w-[34%]">
        <span className="lantern-light absolute left-[-6%] top-[30%] h-[70%] w-[70%] rounded-full" />
        <DecorImage name="lanterns" sizing="height" behind={false} className="inset-y-0 left-0" />
      </div>
      <SectionHeading eyebrow="Guestbook" title="축하 메시지" description="따뜻한 축하의 한마디를 남겨 주세요" />
      <div ref={ref}>
        <Reveal className="mb-6 flex items-center justify-between">
          <p className="text-[13px] text-ink-soft">
            {status === 'ready' && (
              <>
                총 <span className="tabular-nums text-ink">{total}</span>개의 메시지
              </>
            )}
          </p>
          <Button variant="primary" icon={<PenLine size={15} strokeWidth={1.5} />} onClick={() => setWriteOpen(true)} className="min-h-11 px-4 text-[13px]">
            작성하기
          </Button>
        </Reveal>

        {(status === 'idle' || status === 'loading') && <Skeleton />}

        {status === 'error' && (
          <div className="py-10 text-center">
            <p className="text-[14px] text-ink-soft">{error}</p>
            <Button className="mt-4" icon={<RotateCw size={15} strokeWidth={1.5} />} onClick={() => load(0)}>
              다시 불러오기
            </Button>
          </div>
        )}

        {(status === 'ready' || status === 'loadingMore') && entries.length === 0 && (
          <div className="flex flex-col items-center py-12 text-center">
            <PlumFlower size={28} />
            <p className="mt-4 font-serif text-[15px] text-ink">아직 남겨진 메시지가 없습니다</p>
            <p className="mt-1 text-[13px] text-ink-soft">첫 번째 축하 메시지를 남겨 주세요</p>
          </div>
        )}

        {entries.length > 0 && (
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {entries.map((entry) => (
                <motion.li
                  key={entry.id}
                  layout
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-paper relative rounded-sm border border-hanji-deep px-5 py-4"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate font-serif text-[15px] text-ink">{entry.name}</p>
                    <div className="flex shrink-0 items-center gap-1">
                      <time dateTime={entry.createdAt} className="font-latin text-[12px] tracking-wider text-ink-soft">
                        {formatShortDate(entry.createdAt, weddingConfig.timeZone)}
                      </time>
                      <button
                        type="button"
                        onClick={() => setDeleting(entry)}
                        aria-label={`${entry.name} 님의 메시지 삭제`}
                        className="-mr-2 flex h-8 w-8 items-center justify-center rounded-full text-ink-soft/70 transition-colors hover:text-ink"
                      >
                        <X size={14} strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                  {/* 텍스트 노드로만 렌더링 (HTML 해석 안 함) */}
                  <p className="mt-2 whitespace-pre-line break-words text-[14px] leading-[1.75] text-ink-soft">{entry.message}</p>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}

        {hasNext && entries.length > 0 && (
          <div className="mt-6 flex justify-center">
            <Button variant="ghost" loading={status === 'loadingMore'} onClick={() => load(page + 1)} className="border border-hanji-deep">
              더보기
            </Button>
          </div>
        )}
        <MockNotice isMock={guestbookApi.isMock} />
      </div>
      <GuestbookWriteModal open={writeOpen} onClose={() => setWriteOpen(false)} onCreated={onCreated} />
      <GuestbookDeleteModal entry={deleting} onClose={() => setDeleting(null)} onDeleted={onDeleted} />
    </Section>
  );
}
