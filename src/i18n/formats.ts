import type { Formats } from 'next-intl';

export const formats = {
  dateTime: {
    /** 화면에 보이는 날짜는 이 하나로 쓴다("2026년 12월 26일"). 목록·문장 어디서나 같다. */
    date: { year: 'numeric', month: 'long', day: 'numeric' },
    dateTime: {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    },
  },
} satisfies Formats;
