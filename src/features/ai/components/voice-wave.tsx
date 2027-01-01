import { cn } from '@/lib/utils';

const WAVE_HEIGHTS = [
  'h-3',
  'h-5',
  'h-7',
  'h-4',
  'h-8',
  'h-6',
  'h-9',
  'h-5',
  'h-7',
  'h-4',
  'h-6',
  'h-8',
  'h-5',
  'h-9',
  'h-6',
  'h-4',
  'h-7',
  'h-5',
  'h-8',
  'h-6',
  'h-4',
  'h-7',
  'h-5',
  'h-3',
];
const WAVE_DELAYS = [
  '[animation-delay:0ms]',
  '[animation-delay:150ms]',
  '[animation-delay:300ms]',
  '[animation-delay:450ms]',
];

/** 녹음 중임을 알리는 움직임이라 "움직임 줄이기"에서도 깜빡임은 남기고, 높이 전환만 끈다. */
export function VoiceWave({ isActive }: { isActive: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="flex h-10 items-center justify-center gap-1"
    >
      {WAVE_HEIGHTS.map((height, index) => (
        <span
          key={index}
          data-allow-motion
          className={cn(
            'w-0.75 rounded-full transition-[height] duration-200 ease-standard motion-reduce:transition-none',
            isActive
              ? cn(
                  'animate-pulse bg-primary',
                  height,
                  WAVE_DELAYS[index % WAVE_DELAYS.length],
                )
              : 'h-0.75 bg-border-strong',
          )}
        />
      ))}
    </div>
  );
}
