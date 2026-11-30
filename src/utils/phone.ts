export const digitsOnly = (phone: string) => phone.replace(/[^\d+]/g, '');
export const telHref = (phone: string) => `tel:${digitsOnly(phone)}`;
/** iOS 는 sms:번호&body=, Android 는 sms:번호?body= 를 쓰지만 본문 없이 번호만 넘기면 양쪽 모두 동작한다. */
export const smsHref = (phone: string) => `sms:${digitsOnly(phone)}`;
