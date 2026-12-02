import { CalendarPlus, ExternalLink } from 'lucide-react';
import { useMemo } from 'react';
import { weddingConfig } from '../../config/wedding.config';
import { getSiteUrl, givenName, weddingDate, weddingParts, weddingText } from '../../config/derived';
import { useCountdown } from '../../hooks/useCountdown';
import { useDday } from '../../hooks/useDday';
import { downloadIcs, googleCalendarUrl, type CalendarEvent } from '../../utils/calendar';
import { buildMonthGrid } from '../../utils/date';
import { cn } from '../../utils/cn';
import { Button, LinkButton } from '../common/Button';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';
import { SmartImage } from '../common/SmartImage';

const WEEKDAYS_KO = ['일', '월', '화', '수', '목', '금', '토'];

function CountBox({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="font-latin text-[18px] leading-none text-ink tabular-nums">{String(value).padStart(2, '0')}</span>
      <span className="mt-1 text-[10px] text-ink-soft">{label}</span>
    </div>
  );
}

/** 예식 장소 및 시간 안내 — 일시/장소, 작은 달력, 남은 날, 캘린더 저장 */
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
      location: `${[venue.name, venue.floor, venue.hall].filter(Boolean).join(' ')} (${venue.roadAddress})`,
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
      <SectionHeading eyebrow="언제, 어디서" title="예식 장소 및 시간 안내" titleClassName="!text-[clamp(19px,5.6vw,26px)] !tracking-[0.06em]" description="저희의 혼례는 이렇게 진행됩니다" />

      <Reveal className="text-center">
        <p className="font-latin text-[38px] font-medium leading-none tracking-[0.12em] text-ink">{weddingText.dotDate}</p>
        <p className="mt-4 font-serif text-[17px] tracking-[0.08em] text-ink">
          {weddingText.weekday} {weddingText.time}
        </p>
        <p className="mt-1 text-[14px] text-ink-soft">
          {[venue.name, venue.floor, venue.hall].filter(Boolean).join(' · ')}
        </p>
      </Reveal>

      {venue.photo && (
        <Reveal className="gold-frame mt-10 p-1.5">
          <div className="aspect-[16/10] overflow-hidden">
            <SmartImage src={venue.photo} alt={`${venue.name} 전경`} className="h-full w-full object-cover" width={800} height={500} />
          </div>
        </Reveal>
      )}

      {/* 달력 (작은 크기) — 날짜 위치와 남은 날을 한눈에 */}
      <Reveal className="bg-paper-light gold-frame isolate mx-auto mt-8 max-w-[300px] px-4 pb-4 pt-5">
        <p className="text-center font-serif text-[15px] text-ink">
          {weddingParts.year}년 {weddingParts.month}월
        </p>
        <div className="hairline my-3" />
        <table className="w-full table-fixed text-center" aria-label={`${weddingParts.year}년 ${weddingParts.month}월 달력`}>
          <thead>
            <tr>
              {WEEKDAYS_KO.map((d, i) => (
                <th key={d} scope="col" className={cn('pb-1.5 text-[11px] font-medium', i === 0 ? 'text-crimson' : i === 6 ? 'text-pine' : 'text-ink-soft')}>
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
                    <td key={di} className="py-0.5">
                      {day && (
                        <span
                          className={cn(
                            'relative mx-auto flex h-7 w-7 items-center justify-center rounded-full text-[12px] tabular-nums',
                            isWedding ? 'bg-crimson font-semibold text-hanji-light shadow-[0_3px_10px_-4px_rgba(145,61,64,0.8)]' : di === 0 ? 'text-crimson/80' : 'text-ink',
                          )}
                          aria-label={isWedding ? `${day}일 예식일` : undefined}
                        >
                          {day}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="hairline my-3" />

        {/* 남은 시간 */}
        {dday >= 0 && !countdown.isPast && (
          <div className="flex items-start justify-center gap-2.5" aria-hidden="true">
            <CountBox value={countdown.days} label="일" />
            <span className="text-[15px] leading-none text-gold">:</span>
            <CountBox value={countdown.hours} label="시간" />
            <span className="text-[15px] leading-none text-gold">:</span>
            <CountBox value={countdown.minutes} label="분" />
            <span className="text-[15px] leading-none text-gold">:</span>
            <CountBox value={countdown.seconds} label="초" />
          </div>
        )}
        <p className="mt-3 text-center text-[13px] text-ink">{ddayMessage}</p>
      </Reveal>

      <Reveal className="mx-auto mt-6 grid max-w-[340px] grid-cols-2 gap-3">
        <Button icon={<CalendarPlus size={16} strokeWidth={1.5} />} onClick={() => downloadIcs(event)} className="px-3">
          캘린더 저장
        </Button>
        <LinkButton href={googleCalendarUrl(event)} external icon={<ExternalLink size={15} strokeWidth={1.5} />} className="px-3">
          구글 캘린더
        </LinkButton>
      </Reveal>
    </Section>
  );
}
