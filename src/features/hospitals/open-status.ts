import type { components } from '@/lib/api/schema';

type OperatingInfo = components['schemas']['OperatingInfo'];

export type OpenStatus = { state: 'open'; until: string } | { state: 'closed' };

const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;
const TIME = /^([01]\d|2[0-4]):?([0-5]\d)$/;
const RANGE = /(\d{1,2}):?(\d{2})\s*[~-]\s*(\d{1,2}):?(\d{2})/;

/** "09:00"과 "0900" 두 형식을 모두 받는다. */
function toMinutes(value: string | null): number | null {
  const match = value?.trim().match(TIME);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

const pad = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

/** 기기 시간대와 관계없이 병원 기준(Asia/Seoul)으로 잰다. */
function seoulClock(now: Date) {
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return {
    day: DAYS[kst.getUTCDay()],
    minutes: kst.getUTCHours() * 60 + kst.getUTCMinutes(),
  };
}

/** 공휴일은 알 수 없어 요일로만 판단하고, 그날 시간이 없거나 형식이 틀리면 null이다. */
export function openStatus(info: OperatingInfo, now: Date): OpenStatus | null {
  const { day, minutes } = seoulClock(now);
  const today = info.hours.find((hours) => hours.day === day);
  if (!today) return null;
  const start = toMinutes(today.start);
  const end = toMinutes(today.end);
  if (start === null || end === null || end <= start) return null;
  if (minutes < start || minutes >= end) return { state: 'closed' };

  /** 점심시간은 자유 문구라 "HH:MM ~ HH:MM"을 읽을 수 있을 때만 반영한다. */
  const lunchText = day === 'SAT' ? info.lunch.saturday : info.lunch.weekday;
  const lunch = lunchText?.match(RANGE);
  if (lunch) {
    const lunchStart = Number(lunch[1]) * 60 + Number(lunch[2]);
    const lunchEnd = Number(lunch[3]) * 60 + Number(lunch[4]);
    if (minutes >= lunchStart && minutes < lunchEnd) return { state: 'closed' };
  }
  return { state: 'open', until: pad(end) };
}
