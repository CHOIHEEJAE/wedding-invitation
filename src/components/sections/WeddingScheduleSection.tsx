import { CalendarPlus, ExternalLink } from 'lucide-react';
import { useMemo } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import { getSiteUrl, givenName, weddingDate, weddingParts, weddingText } from '../../config/derived';
import { useCountdown } from '../../hooks/useCountdown';
import { useDday } from '../../hooks/useDday';
import { downloadIcs, googleCalendarUrl, type CalendarEvent } from '../../utils/calendar';
import { buildMonthGrid, formatDday, WEEKDAYS_EN } from '../../utils/date';
import { cn } from '../../utils/cn';
import { Button, LinkButton } from '../common/Button';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';
import { SmartImage } from '../common/SmartImage';
import { PlumFlower } from '../decorations/PlumBranch';
import { LatticeCorners } from '../decorations/DecorImage';

const MONTHS_EN = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];

function CountBox({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="font-latin text-[30px] leading-none text-ink tabular-nums">{String(value).padStart(2, '0')}</span>
      <span className="mt-2 font-latin text-[10px] tracking-[0.25em] text-ink-soft">{label}</span>
    </div>
  );
}

/** SECTION 07. 예식 안내 — 일시/장소, 월간 달력, D-Day, 캘린더 저장 */
export function WeddingScheduleSection() {
  const { venue, groom, bride, timeZone, durationMinutes } = weddingConfig;
  const weeks = useMemo(() => buildMonthGrid(weddingParts.year, weddingParts.month), []);
  const dday = useDday(weddingDate, timeZone);
  const countdown = useCountdown(weddingDate, dday >= 0);

  const event: CalendarEvent = useMemo(
    () => ({
      title: `${groom.name} ♥ ${bride.name} 결혼식`,
      start: weddingDate,
      durationMinutes,
      location: `${venue.name} ${venue.floor ?? ''} ${venue.hall} (${venue.roadAddress})`.replace(/\s+/g, ' '),
      description: `${groom.name} ♥ ${bride.name}의 결혼식에 초대합니다.`,
      url: getSiteUrl(),
    }),
    [groom.name, bride.name, durationMinutes, venue],
  );

  const ddayMessage =
    dday > 0 ? (
      <>
        {givenName(groom.name)} <span className="text-crimson">♥</span> {givenName(bride.name)}의 결혼식이 <strong className="font-semibold text-crimson">{dday}일</strong> 남았습니다
      </>
    ) : dday === 0 ? (
      <>오늘, 두 사람이 부부가 됩니다</>
    ) : (
      <>두 사람이 부부가 된 지 {Math.abs(dday)}일이 지났습니다</>
    );

  return (
    <Section id="schedule">
      {/* 창호 살 그림자가 비스듬히 드리운 벽 */}
      <div aria-hidden="true" className="changho-shadow pointer-events-none absolute -inset-x-24 -top-10 -z-10 h-[620px]" />
      <SectionHeading eyebrow="Wedding Day" title="예식 안내" description="저희의 혼례는 이렇게 진행됩니다" />

      <Reveal className="text-center">
        <p className="font-latin text-[38px] font-medium leading-none tracking-[0.12em] text-ink">{weddingText.dotDate}</p>
        <p className="mt-4 font-serif text-[17px] tracking-[0.08em] text-ink">
          {weddingText.weekday} {weddingText.time}
        </p>
        <p className="mt-1 text-[14px] text-ink-soft">
          {venue.name} · {[venue.floor, venue.hall].filter(Boolean).join(' ')}
        </p>
      </Reveal>

      {venue.photo && (
        <Reveal className="gold-frame mt-10 p-1.5">
          <div className="aspect-[16/10] overflow-hidden">
            <SmartImage src={venue.photo} alt={`${venue.name} 전경`} className="h-full w-full object-cover" width={800} height={500} />
          </div>
        </Reveal>
      )}

      {/* 달력 */}
      <Reveal className="bg-paper-light gold-frame isolate mt-10 px-5 pb-6 pt-7">
        <LatticeCorners />
        <div className="text-center">
          <p className="font-latin text-[13px] tracking-[0.4em] text-gold">{MONTHS_EN[weddingParts.month - 1]}</p>
          <p className="mt-1 font-serif text-[20px] text-ink">
            {weddingParts.year}년 {weddingParts.month}월
          </p>
        </div>
        <div className="hairline my-5" />
        <table className="w-full table-fixed text-center" aria-label={`${weddingParts.year}년 ${weddingParts.month}월 달력`}>
          <thead>
            <tr>
              {WEEKDAYS_EN.map((d, i) => (
                <th key={d} scope="col" className={cn('pb-3 font-latin text-[11px] font-medium tracking-wider', i === 0 ? 'text-crimson' : i === 6 ? 'text-pine' : 'text-ink-soft')}>
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, wi) => (
              <tr key={wi}>
                {week.map((day, di) => {
                  const isWedding = day === weddingParts.day;
                  return (
                    <td key={di} className="py-1">
                      {day && (
                        <span
                          className={cn(
                            'relative mx-auto flex h-9 w-9 items-center justify-center rounded-full text-[14px] tabular-nums',
                            isWedding ? 'bg-crimson font-semibold text-hanji-light shadow-[0_4px_12px_-4px_rgba(145,61,64,0.8)]' : di === 0 ? 'text-crimson/80' : 'text-ink',
                          )}
                          aria-label={isWedding ? `${day}일 예식일` : undefined}
                        >
                          {day}
                          {isWedding && <PlumFlower size={12} className="absolute -right-1 -top-1" />}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="hairline my-5" />

        {/* D-Day */}
        {dday >= 0 && !countdown.isPast && (
          <div className="flex items-start justify-center gap-4" aria-hidden="true">
            <CountBox value={countdown.days} label="DAYS" />
            <span className="pt-1 font-latin text-[22px] text-gold">:</span>
            <CountBox value={countdown.hours} label="HOUR" />
            <span className="pt-1 font-latin text-[22px] text-gold">:</span>
            <CountBox value={countdown.minutes} label="MIN" />
            <span className="pt-1 font-latin text-[22px] text-gold">:</span>
            <CountBox value={countdown.seconds} label="SEC" />
          </div>
        )}
        <p className="mt-5 text-center text-[14px] text-ink">
          <span className="mr-2 inline-block rounded-full border border-crimson/40 px-2.5 py-0.5 font-latin text-[13px] tracking-wider text-crimson">{formatDday(dday)}</span>
          {ddayMessage}
        </p>
      </Reveal>

      <Reveal className="mt-8 grid grid-cols-2 gap-3">
        <Button icon={<CalendarPlus size={16} strokeWidth={1.5} />} onClick={() => downloadIcs(event)} className="px-3">
          캘린더 저장
        </Button>
        <LinkButton href={googleCalendarUrl(event)} external icon={<ExternalLink size={15} strokeWidth={1.5} />} className="px-3">
          Google 캘린더
        </LinkButton>
      </Reveal>
    </Section>
  );
}
