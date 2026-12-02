import { MessageSquare, Phone } from 'lucide-react';
import { useWeddingConfig } from '../../hooks/useWeddingConfig';
import type { Contact, Person } from '../../types/wedding';
import { smsHref, telHref } from '../../utils/phone';
import { Modal } from '../common/Modal';

function contactsOf(person: Person, side: '신랑' | '신부'): Contact[] {
  const list: Contact[] = [{ relation: side, name: person.name, phone: person.phone }];
  if (person.father) list.push({ relation: `${side} 아버지`, name: person.father.name, phone: person.father.phone });
  if (person.mother) list.push({ relation: `${side} 어머니`, name: person.mother.name, phone: person.mother.phone });
  // 연락처가 빈칸이어도 목록에는 보여 주고, 버튼만 비활성화한다.
  return list;
}

function ContactGroup({ title, contacts, accent }: { title: string; contacts: Contact[]; accent: string }) {
  return (
    <div>
      <p className={`mb-2 text-center font-serif text-[13px] tracking-[0.2em] ${accent}`}>{title}</p>
      <ul className="divide-y divide-hanji-deep border-y border-hanji-deep">
        {contacts.map((c) => (
          <li key={c.relation} className="flex items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-[12px] text-ink-soft">{c.relation}</p>
              <p className="font-serif text-[15px] text-ink">{c.name}</p>
            </div>
            {c.phone ? (
              <>
                <a href={telHref(c.phone)} aria-label={`${c.relation} ${c.name}에게 전화`} className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/50 text-pine transition active:scale-95">
                  <Phone size={17} strokeWidth={1.5} />
                </a>
                <a href={smsHref(c.phone)} aria-label={`${c.relation} ${c.name}에게 문자`} className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/50 text-crimson transition active:scale-95">
                  <MessageSquare size={17} strokeWidth={1.5} />
                </a>
              </>
            ) : (
              <>
                <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full border border-hanji-deep text-ink-soft/40">
                  <Phone size={17} strokeWidth={1.5} />
                </span>
                <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full border border-hanji-deep text-ink-soft/40">
                  <MessageSquare size={17} strokeWidth={1.5} />
                </span>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 양가 혼주(및 신랑·신부) 연락처 */
export function ParentContactModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { groom, bride } = useWeddingConfig();
  return (
    <Modal open={open} onClose={onClose} title="연락하기">
      <div className="space-y-7">
        <ContactGroup title="신랑 측" contacts={contactsOf(groom, '신랑')} accent="text-pine" />
        <ContactGroup title="신부 측" contacts={contactsOf(bride, '신부')} accent="text-crimson" />
      </div>
    </Modal>
  );
}
