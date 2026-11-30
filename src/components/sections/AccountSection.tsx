import { Copy } from 'lucide-react';
import { weddingConfig } from '../../config/wedding.config';
import type { BankAccount } from '../../types/wedding';
import { copyText } from '../../utils/clipboard';
import { AccordionItem } from '../common/Accordion';
import { Reveal } from '../common/Reveal';
import { Section, SectionHeading } from '../common/Section';
import { useToast } from '../common/Toast';
import { DecorImage } from '../decorations/DecorImage';

function AccountRow({ account }: { account: BankAccount }) {
  const toast = useToast();
  const empty = !account.number;
  const copy = async () => {
    if (empty) return;
    const ok = await copyText(`${account.bank} ${account.number}`);
    toast(ok ? `${account.holder}님의 계좌번호가 복사되었습니다.` : '복사에 실패했습니다.');
  };
  return (
    <li className="flex items-center gap-3 py-4">
      <div className="min-w-0 flex-1">
        <p className="text-[12px] text-ink-soft">
          {account.relation} · <span className="text-ink">{account.holder}</span>
        </p>
        <p className="mt-1 text-[14px] tabular-nums text-ink">
          <span className="mr-1.5 text-ink-soft">{account.bank}</span>
          {account.number || '\u00A0'}
        </p>
      </div>
      <button
        type="button"
        onClick={copy}
        disabled={empty}
        aria-label={`${account.holder} 계좌번호 복사`}
        className="flex h-10 shrink-0 items-center gap-1 rounded-full border border-gold/50 bg-hanji-light px-3.5 text-[12px] text-ink transition active:scale-95 disabled:border-hanji-deep disabled:text-ink-soft/40 disabled:active:scale-100"
      >
        <Copy size={13} strokeWidth={1.5} />
        복사
      </button>
    </li>
  );
}

/** SECTION 12. 마음 전하실 곳 */
export function AccountSection() {
  const { accounts } = weddingConfig;
  const groups = [
    { key: 'groom' as const, label: '신랑 측 계좌번호', dot: 'bg-pine' },
    { key: 'bride' as const, label: '신부 측 계좌번호', dot: 'bg-crimson' },
  ].filter((g) => accounts[g.key].length > 0);

  return (
    <Section id="account">
      <DecorImage name="plum-corner" flip="x" className="-left-[6%] -top-1 w-[40%]" />
      <SectionHeading
        eyebrow="With Heart"
        title="마음 전하실 곳"
        description={
          <>
            참석이 어려우신 분들을 위해 계좌번호를 안내드립니다.
            <br />
            너그러운 마음으로 양해 부탁드립니다.
          </>
        }
      />
      <Reveal className="space-y-3">
        {groups.map((g) => (
          <AccordionItem
            key={g.key}
            className="gold-frame bg-hanji-light/75 px-5"
            header={
              <span className="flex items-center gap-2.5 font-serif text-[15px] text-ink">
                <span className={`h-2 w-2 rotate-45 ${g.dot}`} aria-hidden="true" />
                {g.label}
              </span>
            }
          >
            <ul className="divide-y divide-hanji-deep border-t border-hanji-deep">
              {accounts[g.key].map((a) => (
                <AccountRow key={a.relation} account={a} />
              ))}
            </ul>
          </AccordionItem>
        ))}
      </Reveal>
    </Section>
  );
}
