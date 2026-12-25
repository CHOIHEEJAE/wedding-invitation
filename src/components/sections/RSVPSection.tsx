import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Minus, PencilLine, Plus, UserPlus } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ApiError } from '../../api/apiClient';
import { rsvpApi } from '../../api/rsvpApi';
import { DEFAULT_SHUTTLE_REGIONS } from '../../config/siteContent';
import { weddingConfig } from '../../config/wedding.config';
import { useWeddingConfig } from '../../hooks/useWeddingConfig';
import type { MealOption, RsvpRequest, RsvpResponse, ShuttleRegion } from '../../types/api';
import { cn } from '../../utils/cn';
import { charLength, clipChars, LIMITS, sanitizeText, validateRsvp, type RsvpErrors, type RsvpFormValues } from '../../utils/validation';
import { Button } from '../common/Button';
import { MockNotice } from '../common/MockNotice';
import { Modal } from '../common/Modal';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';
import { useToast } from '../common/Toast';

const INITIAL: RsvpFormValues = { side: null, name: '', attending: null, companions: 0, meal: null, shuttleUse: false, shuttleRegion: null, message: '' };

const shuttleText = (s: ShuttleRegion | null | undefined) => (s ? `이용 (${s})` : '미이용');

const MEAL_LABEL: Record<MealOption, string> = { yes: '식사 예정', no: '식사 안 함', undecided: '미정' };

function toRequest(v: RsvpFormValues): RsvpRequest {
  const attending = Boolean(v.attending);
  return {
    side: v.side!,
    name: sanitizeText(v.name, LIMITS.name),
    attending,
    companionCount: attending ? v.companions : 0,
    totalCount: attending ? v.companions + 1 : 0,
    meal: attending ? v.meal : null,
    shuttle: attending && v.shuttleUse ? v.shuttleRegion : null,
    message: sanitizeText(v.message, LIMITS.rsvpMessage) || undefined,
  };
}

function fromResponse(r: RsvpResponse): RsvpFormValues {
  return { side: r.side, name: r.name, attending: r.attending, companions: r.companionCount, meal: r.meal, shuttleUse: Boolean(r.shuttle), shuttleRegion: r.shuttle ?? null, message: r.message ?? '' };
}

// ── 작은 입력 컴포넌트 ─────────────────────
function Field({ label, required, error, children, hint }: { label: string; required?: boolean; error?: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <span className="text-[13px] font-medium text-ink">
          {label}
          {required && <span className="ml-0.5 text-crimson">*</span>}
        </span>
        {hint}
      </div>
      {children}
      {error && (
        <p className="mt-1.5 text-[12px] text-crimson" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function Choice<T extends string | boolean>({
  value,
  options,
  onChange,
  disabled,
  name,
}: {
  value: T | null;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  disabled?: boolean;
  name: string;
}) {
  return (
    <div role="radiogroup" aria-label={name} className={cn('grid gap-2', options.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}>
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(o.value)}
            className={cn(
              'flex min-h-12 items-center justify-center gap-1.5 rounded-xl border px-2 text-[14px] transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40',
              active ? 'border-crimson bg-crimson text-hanji-light shadow-[0_4px_14px_-6px_rgba(145,61,64,0.7)]' : 'border-hanji-deep bg-white/60 text-ink hover:border-gold/70',
            )}
          >
            {active && <Check size={14} strokeWidth={2} />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Stepper({ value, onChange, max, disabled }: { value: number; onChange: (v: number) => void; max: number; disabled?: boolean }) {
  return (
    <div className={cn('flex items-center justify-between rounded-xl border border-hanji-deep bg-white/60 p-1.5', disabled && 'opacity-40')}>
      <button
        type="button"
        aria-label="동반 인원 줄이기"
        disabled={disabled || value <= 0}
        onClick={() => onChange(value - 1)}
        className="flex h-11 w-11 items-center justify-center rounded-lg text-ink transition active:scale-95 disabled:opacity-30"
      >
        <Minus size={18} strokeWidth={1.5} />
      </button>
      <p className="text-center" aria-live="polite">
        <span className="text-[13px] text-ink-soft">본인 외 </span>
        <span className="font-latin text-[24px] tabular-nums text-ink">{value}</span>
        <span className="text-[13px] text-ink-soft"> 명</span>
      </p>
      <button
        type="button"
        aria-label="동반 인원 늘리기"
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
        className="flex h-11 w-11 items-center justify-center rounded-lg text-ink transition active:scale-95 disabled:opacity-30"
      >
        <Plus size={18} strokeWidth={1.5} />
      </button>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2.5 text-[14px]">
      <dt className="shrink-0 text-ink-soft">{label}</dt>
      <dd className="text-right text-ink">{value}</dd>
    </div>
  );
}

function Summary({ req }: { req: RsvpRequest }) {
  return (
    <dl className="divide-y divide-hanji-deep border-y border-hanji-deep">
      <SummaryRow label="구분" value={req.side === 'groom' ? '신랑 측' : '신부 측'} />
      <SummaryRow label="성함" value={req.name} />
      <SummaryRow label="참석 여부" value={req.attending ? '참석' : '불참'} />
      {req.attending && (
        <>
          <SummaryRow
            label="참석 인원"
            value={
              <>
                총 <strong className="font-semibold">{req.totalCount}명</strong>
                <span className="text-ink-soft"> (본인 1 + 동반 {req.companionCount})</span>
              </>
            }
          />
          <SummaryRow label="식사" value={req.meal ? MEAL_LABEL[req.meal] : '-'} />
          <SummaryRow label="셔틀버스" value={shuttleText(req.shuttle)} />
        </>
      )}
      {req.message && <SummaryRow label="메시지" value={<span className="whitespace-pre-line break-all">{req.message}</span>} />}
    </dl>
  );
}

/** SECTION 08. 참석 여부 전달 (RSVP) */
export function RSVPSection() {
  const { rsvp, groom, bride } = weddingConfig;
  // 셔틀 탑승 지역은 관리자에서 추가·삭제한다. 하나도 없으면 셔틀 칸을 숨긴다
  const shuttleRegions = useWeddingConfig().transport.shuttle.regions ?? [...DEFAULT_SHUTTLE_REGIONS];
  const toast = useToast();
  const formId = useId();
  const panelId = useId();
  const [expanded, setExpanded] = useState(false);
  const [values, setValues] = useState<RsvpFormValues>(INITIAL);
  const [errors, setErrors] = useState<RsvpErrors>({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  /** 이 브라우저에서 보낸 응답들. 재방문이면 서버가 쿠키로 알아보고 돌려준다. (한 폰으로 가족 응답을 여러 건 보낼 수 있다) */
  const [saved, setSaved] = useState<RsvpResponse[]>([]);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  /** 입력 중인 대상: 수정할 응답 id, 'new'(다른 분 추가), null(목록 보기) */
  const [target, setTarget] = useState<string | null>(null);
  const editing = saved.find((r) => r.id === target);
  const inflight = useRef(false);
  /** 허니팟 입력란 (화면·스크린리더에서 숨김). 봇이 채우면 서버가 거부한다 */
  const honeypotRef = useRef<HTMLInputElement>(null);

  const loadMine = useCallback(async () => {
    setLoadState('loading');
    try {
      setSaved(await rsvpApi.listMine());
      setLoadState('ready');
    } catch {
      setLoadState('error');
    }
  }, []);
  useEffect(() => void loadMine(), [loadMine]);

  const set = <K extends keyof RsvpFormValues>(key: K, v: RsvpFormValues[K]) => {
    setValues((prev) => {
      const next = { ...prev, [key]: v };
      // 불참 선택 시 인원/식사 입력 초기화
      if (key === 'attending' && v === false) {
        next.companions = 0;
        next.meal = null;
        next.shuttleUse = false;
        next.shuttleRegion = null;
      }
      // 미이용으로 돌리면 고른 지역도 비운다
      if (key === 'shuttleUse' && v === false) next.shuttleRegion = null;
      return next;
    });
    if (errors[key as keyof RsvpErrors]) setErrors((e) => ({ ...e, [key]: undefined }));
    if (key === 'shuttleUse' && errors.shuttleRegion) setErrors((e) => ({ ...e, shuttleRegion: undefined }));
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateRsvp(values, rsvp.maxCompanions);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      const first = document.querySelector<HTMLElement>(`#${CSS.escape(formId)} [role="alert"]`);
      first?.parentElement?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSubmitError(null);
    setConfirmOpen(true);
  };

  const confirmSubmit = async () => {
    if (inflight.current) return; // 중복 클릭 방지 (state 반영 전 연타 대비)
    inflight.current = true;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const payload: RsvpRequest = { ...toRequest(values), website: honeypotRef.current?.value || undefined };
      const result = editing ? await rsvpApi.update(editing.id, payload, editing.editToken) : await rsvpApi.create(payload);
      // editToken 은 최초 제출 때만 발급되므로, 수정 응답에는 이전 토큰을 이어 붙여 재수정이 가능하게 한다
      const next = { ...result, editToken: result.editToken ?? editing?.editToken };
      setSaved((prev) => (editing ? prev.map((r) => (r.id === next.id ? next : r)) : [...prev, next]));
      setTarget(null);
      setConfirmOpen(false);
      toast(editing ? '참석 정보가 수정되었습니다.' : '참석 여부가 전달되었습니다. 감사합니다.');
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : '전송에 실패했습니다. 잠시 후 다시 시도해 주세요.');
    } finally {
      inflight.current = false;
      setSubmitting(false);
    }
  };

  const startEdit = (r: RsvpResponse) => {
    const v = fromResponse(r);
    // 그 사이 관리자에서 없앤 탑승 지역이면 비워서 다시 고르게 한다. 셔틀 칸 자체가 없어졌으면 미이용으로
    if (v.shuttleRegion && !shuttleRegions.includes(v.shuttleRegion)) {
      v.shuttleRegion = null;
      v.shuttleUse = shuttleRegions.length > 0;
    }
    setValues(v);
    setErrors({});
    setTarget(r.id);
  };

  const startNew = () => {
    setValues(INITIAL);
    setErrors({});
    setTarget('new');
  };

  const hasSaved = saved.length > 0;
  const showForm = !hasSaved || target !== null;
  const attendingDisabled = values.attending !== true;
  // 셔틀은 식사·동반 인원과 별개. '참석이 어려워요'를 고른 경우에만 막는다
  const shuttleDisabled = values.attending === false;

  return (
    <Section id="rsvp">
      <SectionHeading
        eyebrow="참석 여부"
        title="참석 여부 전달"
        description={
          <>
            자리 준비를 위해 참석 여부를 알려주세요.
            <strong className="mt-3 block font-semibold text-ink [word-break:keep-all]">쾌적한 피로연을 위해<br />참석 여부를 ‘꼭’ 체크해 주시길 부탁드립니다.</strong>
            {rsvp.deadlineText && <span className="mt-2 block text-[13px] text-gold">{rsvp.deadlineText}</span>}
          </>
        }
      />

      <Reveal className="text-center">
        <Button
          variant="primary"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? '접기' : hasSaved ? '참석 여부 확인 · 수정하기' : '참석 여부 알려주기'}
          <ChevronDown size={16} aria-hidden="true" className={cn('transition-transform', expanded && 'rotate-180')} />
        </Button>
      </Reveal>

      <div id={panelId} hidden={!expanded} className="bg-paper gold-frame isolate mt-5 px-5 py-8 min-[380px]:px-7">
        <AnimatePresence mode="wait" initial={false}>
          {loadState === 'loading' ? (
            <motion.p key="loading" exit={{ opacity: 0 }} className="py-6 text-center text-[13px] text-ink-soft" role="status">
              보내신 응답이 있는지 확인하고 있습니다…
            </motion.p>
          ) : showForm ? (
            <motion.form
              key="form"
              id={formId}
              onSubmit={onSubmit}
              noValidate
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* 허니팟: 화면/스크린리더에서 숨김 */}
              <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                <label>
                  Website
                  <input ref={honeypotRef} type="text" name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              {loadState === 'error' && (
                <div className="rounded-lg border border-gold/40 bg-white px-3 py-3 text-center text-[13px] text-ink" role="status">
                  <p>이전에 보내신 응답이 있는지 확인하지 못했습니다.</p>
                  <button type="button" onClick={() => void loadMine()} className="mt-1 min-h-11 px-3 underline underline-offset-4">
                    다시 불러오기
                  </button>
                </div>
              )}
              {editing && <p className="rounded-lg border border-gold/40 bg-white px-3 py-2 text-center text-[13px] text-ink">제출한 응답을 수정하고 있습니다</p>}

              <Field label="어느 분의 하객이신가요?" required error={errors.side}>
                <Choice
                  name="신랑 측 또는 신부 측"
                  value={values.side}
                  onChange={(v) => set('side', v)}
                  options={[
                    { value: 'groom', label: `신랑 측 (${groom.name})` },
                    { value: 'bride', label: `신부 측 (${bride.name})` },
                  ]}
                />
              </Field>

              <Field label="성함" required error={errors.name}>
                <input
                  type="text"
                  inputMode="text"
                  autoComplete="name"
                  value={values.name}
                  onChange={(e) => set('name', clipChars(e.target.value, LIMITS.name))}
                  placeholder="성함을 입력해 주세요"
                  aria-invalid={Boolean(errors.name)}
                  className="h-12 w-full rounded-xl border border-hanji-deep bg-white/70 px-4 text-[16px] text-ink outline-none transition placeholder:text-ink-soft/60 focus:border-gold"
                />
              </Field>

              <Field label="참석 여부" required error={errors.attending}>
                <Choice
                  name="참석 여부"
                  value={values.attending}
                  onChange={(v) => set('attending', v)}
                  options={[
                    { value: true, label: '참석할게요' },
                    { value: false, label: '참석이 어려워요' },
                  ]}
                />
              </Field>

              <Field
                label="동반 인원"
                error={errors.companions}
                hint={
                  values.attending ? (
                    <span className="text-[12px] text-ink-soft">
                      총 참석 <strong className="font-semibold text-crimson">{values.companions + 1}명</strong> (본인 포함)
                    </span>
                  ) : null
                }
              >
                <Stepper value={values.companions} onChange={(v) => set('companions', v)} max={rsvp.maxCompanions} disabled={attendingDisabled} />
              </Field>

              <Field label="식사 여부" required={values.attending === true} error={errors.meal}>
                <Choice
                  name="식사 여부"
                  value={values.meal}
                  onChange={(v) => set('meal', v)}
                  disabled={attendingDisabled}
                  options={[
                    { value: 'yes', label: '예정' },
                    { value: 'no', label: '안 함' },
                    { value: 'undecided', label: '미정' },
                  ]}
                />
              </Field>

              {shuttleRegions.length > 0 && (
                <div className="rounded-xl border border-hanji-deep bg-white/40 p-4">
                  <Field label="셔틀버스 이용 여부" error={errors.shuttleRegion}>
                    <div className="space-y-2">
                      <Choice
                        name="셔틀버스 이용 여부"
                        value={values.shuttleUse}
                        onChange={(v) => set('shuttleUse', v)}
                        disabled={shuttleDisabled}
                        options={[
                          { value: false, label: '미이용' },
                          { value: true, label: '이용' },
                        ]}
                      />
                      {values.shuttleUse && !shuttleDisabled && (
                        <Choice
                          name="셔틀버스 탑승 지역"
                          value={values.shuttleRegion}
                          onChange={(v) => set('shuttleRegion', v)}
                          options={shuttleRegions.map((r) => ({ value: r, label: r }))}
                        />
                      )}
                    </div>
                    <ol className="mt-2 list-decimal space-y-1 pl-4 break-keep text-[12px] leading-relaxed text-ink-soft">
                      <li>
                        원활한 셔틀 대여를 위해 체크해주시면 감사하겠습니다.
                        <br />
                        다만 신청 인원이 10인 이하일 경우 셔틀 운행이 어려울 수 있는 점, 너그러운 양해 부탁드립니다.</li>
                      <li>개별로 오시거나 먼 곳에서 와주시는 귀한 걸음에 감사의 마음을 담아 소정의 답례품을 준비하였습니다.</li>
                      <li>자세한 셔틀버스 정보는 교통편을 참고 부탁드립니다.</li>
                    </ol>
                  </Field>
                </div>
              )}

              <Field label="전하고 싶은 말 (선택)" hint={<span className="text-[12px] tabular-nums text-ink-soft">{charLength(values.message)}/{LIMITS.rsvpMessage}</span>}>
                <textarea
                  value={values.message}
                  onChange={(e) => set('message', clipChars(e.target.value, LIMITS.rsvpMessage))}
                  rows={3}
                  placeholder="신랑·신부에게 전할 말을 남겨 주세요"
                  className="w-full resize-none rounded-xl border border-hanji-deep bg-white/70 px-4 py-3 text-[16px] leading-relaxed text-ink outline-none transition placeholder:text-ink-soft/60 focus:border-gold"
                />
              </Field>

              <div className="flex gap-2 pt-1">
                {hasSaved && (
                  <Button variant="ghost" onClick={() => setTarget(null)} className="flex-1">
                    취소
                  </Button>
                )}
                <Button type="submit" variant="primary" className="flex-[2]">
                  {editing ? '수정 내용 확인' : '참석 여부 전달하기'}
                </Button>
              </div>
            </motion.form>
          ) : (
            <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-crimson text-hanji-light">
                <Check size={22} strokeWidth={2} />
              </div>
              <p className="mt-4 font-serif text-[18px] text-ink">전달되었습니다</p>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">소중한 답변 감사드립니다.</p>
              <ul className="mt-6 space-y-8">
                {saved.map((r) => (
                  <li key={r.id}>
                    <div className="text-left">
                      <Summary req={r} />
                    </div>
                    <Button className="mt-5" icon={<PencilLine size={15} strokeWidth={1.5} />} onClick={() => startEdit(r)}>
                      {saved.length > 1 ? `${r.name}님 응답 수정하기` : '응답 수정하기'}
                    </Button>
                  </li>
                ))}
              </ul>
              <Button variant="ghost" className="mt-4" icon={<UserPlus size={15} strokeWidth={1.5} />} onClick={startNew}>
                다른 분 응답 추가하기
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
        <MockNotice isMock={rsvpApi.isMock} />
      </div>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title={editing ? '이 내용으로 수정할까요?' : '이 내용으로 전달할까요?'} dismissible={!submitting}>
        <Summary req={toRequest(values)} />
        {submitError && (
          <p className="mt-4 rounded-lg bg-crimson/10 px-3 py-2.5 text-center text-[13px] text-crimson" role="alert">
            {submitError}
          </p>
        )}
        <div className="mt-6 flex gap-2">
          <Button variant="ghost" className="flex-1" onClick={() => setConfirmOpen(false)} disabled={submitting}>
            다시 확인
          </Button>
          <Button variant="primary" className="flex-[2]" onClick={confirmSubmit} loading={submitting} data-autofocus>
            {submitting ? '전달 중…' : submitError ? '다시 시도' : editing ? '수정하기' : '전달하기'}
          </Button>
        </div>
      </Modal>
    </Section>
  );
}
