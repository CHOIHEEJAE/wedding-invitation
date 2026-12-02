/**
 * 본문 문장을 마침표(·물음표·느낌표) 단위로 나눈다. 화면에서 문장마다 줄을 바꿔 읽기 쉽게 하기 위함.
 * 마침표 뒤에 공백이 있을 때만 자르므로 '12:00', '2027.04.17' 같은 시간·날짜는 그대로 둔다.
 */
export function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+(?=\S)/)
    .map((s) => s.trim())
    .filter(Boolean);
}
