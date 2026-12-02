import { describe, expect, it } from 'vitest';
import { splitSentences } from './sentences';

describe('splitSentences', () => {
  it('마침표 뒤 공백에서 문장을 나눈다', () => {
    expect(splitSentences('첫 문장입니다. 둘째 문장이에요! (괄호 안)')).toEqual(['첫 문장입니다.', '둘째 문장이에요!', '(괄호 안)']);
  });
  it('시간·날짜의 점은 자르지 않는다', () => {
    expect(splitSentences('12:00 시작, 2027.04.17 토요일')).toEqual(['12:00 시작, 2027.04.17 토요일']);
  });
});
