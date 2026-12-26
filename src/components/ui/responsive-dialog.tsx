'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Dialog } from 'radix-ui';
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';

import { cn } from '@/lib/utils';

import { holdDialogHistory, syncDialogHistory } from './dialog-history';

/** Radix Dialog에 뒤로 가기를 잇는다. 열려 있는 동안 뒤로 가기는 화면을 떠나지 않고 이 대화상자만 닫는다. */
export function ResponsiveDialog({
  open,
  defaultOpen = false,
  onOpenChange,
  ...props
}: ComponentProps<typeof Dialog.Root>) {
  const [isInnerOpen, setIsInnerOpen] = useState(defaultOpen);
  const isOpen = open ?? isInnerOpen;
  const change = (next: boolean) => {
    setIsInnerOpen(next);
    onOpenChange?.(next);
  };
  const changeRef = useRef(change);
  useEffect(() => {
    changeRef.current = change;
  });
  useEffect(() => {
    if (!isOpen) {
      syncDialogHistory();
      return;
    }
    return holdDialogHistory(() => changeRef.current(false));
  }, [isOpen]);
  return <Dialog.Root open={isOpen} onOpenChange={change} {...props} />;
}
export const ResponsiveDialogTrigger = Dialog.Trigger;

/** md(768px) 미만은 바텀시트, md부터 가운데 모달. 화면 폭을 JS로 재지 않고 CSS로만 바꾼다(docs 13.3). */
export function ResponsiveDialogContent({
  title,
  description,
  footer,
  children,
  className,
  onOpenAutoFocus,
  onCloseAutoFocus,
  onPointerDownOutside,
  ...props
}: Omit<ComponentProps<typeof Dialog.Content>, 'title'> & {
  title: string;
  /** 보조 설명. 화면에는 숨기고 스크린 리더에만 읽힌다. */
  description?: string;
  /** 하단에 고정되는 행동 영역(초기화·적용). */
  footer?: ReactNode;
}) {
  const t = useTranslations('common.actions');
  /** Trigger 없이 열면 Radix가 포커스를 돌려줄 곳을 모른다. 열 때의 포커스를 기억했다가 돌려준다. */
  const openerRef = useRef<HTMLElement | null>(null);
  const openedAt = useRef(0);
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-(--z-overlay) bg-overlay duration-200 ease-standard data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
      <Dialog.Content
        data-slot="responsive-dialog"
        {...(!description && { 'aria-describedby': undefined })}
        className={cn(
          'fixed inset-x-0 bottom-0 z-(--z-overlay) flex max-h-[88dvh] flex-col rounded-t-3xl bg-bg pb-safe shadow-sheet outline-none',
          /** 낮은 화면(가로 모드·큰 글자)에서는 머리·바닥이 본문을 가리지 않게 시트 전체를 한 번에 스크롤한다. */
          '[@media(max-height:40rem)]:overflow-y-auto',
          'duration-200 ease-standard data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom',
          'md:inset-x-auto md:top-1/2 md:bottom-auto md:left-1/2 md:max-h-[80dvh] md:w-[calc(100%-4rem)] md:max-w-lg md:-translate-1/2 md:rounded-xl md:pb-0 md:shadow-float',
          'md:data-[state=closed]:fade-out-0 md:data-[state=closed]:slide-out-to-bottom-4 md:data-[state=open]:fade-in-0 md:data-[state=open]:slide-in-from-bottom-4',
          className,
        )}
        {...props}
        onPointerDownOutside={(event) => {
          onPointerDownOutside?.(event);
          /** 여는 버튼을 빠르게 두 번 누르면 둘째 누름이 바깥 누름이 되어 열리자마자 닫힌다. */
          if (performance.now() - openedAt.current < 300)
            event.preventDefault();
        }}
        onOpenAutoFocus={(event) => {
          openedAt.current = performance.now();
          openerRef.current =
            document.activeElement instanceof HTMLElement &&
            document.activeElement !== document.body
              ? document.activeElement
              : null;
          onOpenAutoFocus?.(event);
        }}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event);
          if (event.defaultPrevented || !openerRef.current?.isConnected) return;
          event.preventDefault();
          openerRef.current.focus();
        }}
      >
        <span
          aria-hidden="true"
          className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-border-strong/50 md:hidden"
        />
        <div className="flex shrink-0 items-center justify-between gap-2 pt-2 pr-2 pl-5 max-[22rem]:pr-1 max-[22rem]:pl-3 md:pt-4 md:pr-3 md:pl-6">
          <Dialog.Title className="min-w-0 text-heading break-keep">
            {title}
          </Dialog.Title>
          <Dialog.Close
            aria-label={t('close')}
            className="flex size-11 shrink-0 items-center justify-center rounded-lg text-text-secondary hover:bg-surface active:bg-surface-strong"
          >
            <X aria-hidden="true" className="size-6" strokeWidth={2} />
          </Dialog.Close>
        </div>
        {description && (
          <Dialog.Description className="sr-only">
            {description}
          </Dialog.Description>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-2 px-page pb-4 max-[22rem]:px-3 md:px-6 md:pb-6 [@media(max-height:40rem)]:flex-none [@media(max-height:40rem)]:overflow-visible">
          {children}
        </div>
        {footer && (
          <div className="flex shrink-0 flex-wrap gap-2 border-t border-hairline bg-bg py-3 px-page max-[22rem]:px-3 md:rounded-b-xl md:px-6 md:py-4">
            {footer}
          </div>
        )}
      </Dialog.Content>
    </Dialog.Portal>
  );
}
