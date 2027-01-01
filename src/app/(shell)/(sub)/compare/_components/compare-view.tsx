'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Building2, CircleAlert } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { PageContainer } from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { buildCompareHref } from '@/features/comparison/compare-params';
import { orderHospitals } from '@/features/comparison/compare-rows';
import { useCompareStore } from '@/features/comparison/compare-store';
import { comparisonQueries } from '@/features/comparison/queries';
import { formatItemPath } from '@/features/npay/item-name';
import { errorMessageKey } from '@/lib/api/error-message';
import { ApiError } from '@/lib/api/errors';
import { startNavigation } from '@/lib/navigation/start-navigation';

import { CompareBody } from './compare-body';
import { CompareEmpty } from './compare-empty';
import { CompareHeader } from './compare-header';
import { CompareSkeleton } from './compare-skeleton';
import { MixedItemsNotice } from './mixed-items-notice';
import { useComparisonBasis } from './use-comparison-basis';
import { useMissingHospitals } from './use-missing-hospitals';

const hasCode = (error: unknown, code: string) =>
  error instanceof ApiError && error.code === code;

export function CompareView({
  ykihos,
  item,
  dropped,
}: {
  ykihos: string[];
  item: string | null;
  /** 공유 링크에서 더 이상 공개되지 않아 뺀 병원 수. */
  dropped: number;
}) {
  const t = useTranslations('comparison');
  const tErrors = useTranslations('errors');
  const tActions = useTranslations('common.actions');
  const tMeta = useTranslations('metadata');
  const router = useRouter();
  const regionRef = useRef<HTMLDivElement>(null);
  const [isCommonExpanded, setIsCommonExpanded] = useState(false);
  const removeFromBasket = useCompareStore((state) => state.remove);
  const adoptBasket = useCompareStore((state) => state.adopt);
  const hasHospitals = ykihos.length > 0;

  const base = useQuery({
    ...comparisonQueries.table(ykihos),
    enabled: hasHospitals,
    placeholderData: keepPreviousData,
  });
  const baseItemRow = item
    ? base.data?.items.find((row) => row.npayCode === item)
    : undefined;
  /** 함께 공개한 항목(기본 응답)에 선택 항목이 없을 때만(일부 병원만 공개·100개 초과) 항목을 따로 묻는다. */
  const needsItemQuery =
    item != null && base.isSuccess && !base.isPlaceholderData && !baseItemRow;
  const selected = useQuery({
    ...comparisonQueries.table(ykihos, item ? [item] : []),
    enabled: needsItemQuery,
    placeholderData: keepPreviousData,
  });
  const isItemMissing = hasCode(selected.error, 'NPAY_ITEM_NOT_FOUND');
  const activeItem = item && !isItemMissing ? item : null;
  const error = base.error ?? (isItemMissing ? null : selected.error);
  const isPending = base.isPending || (needsItemQuery && selected.isPending);

  const isHospitalMissing = hasCode(base.error, 'HOSPITAL_NOT_FOUND');
  const { isChecking, remaining } = useMissingHospitals({
    ykihos,
    item,
    dropped,
    isHospitalMissing,
  });

  const hospitals = base.data
    ? orderHospitals(base.data.hospitals, ykihos)
    : [];
  const itemRow =
    baseItemRow ??
    ((activeItem &&
      selected.data?.items.find((row) => row.npayCode === activeItem)) ||
      null);
  const itemName = itemRow
    ? formatItemPath(itemRow.itemName, itemRow.categoryName)
    : null;

  const { basis, settledBasis, summary, dates, isVariantsPending } =
    useComparisonBasis({
      hospitals,
      itemRow,
      isTableSettled: !error && !isPending,
    });

  const otherItems =
    base.data?.items.filter((row) => row.npayCode !== itemRow?.npayCode) ?? [];
  const addHref = activeItem ? (`/items/${activeItem}` as const) : '/search';

  const documentTitle = itemName
    ? t('page.documentTitle', { item: itemName })
    : t('page.metaTitle');

  /** 앞 화면(항목 가격)이 바꿔 둔 제목이 남지 않도록 항목 이름이 들어간 제목으로 맞춘다. */
  useEffect(() => {
    document.title = tMeta('pageTitle', { title: documentTitle });
  }, [documentTitle, tMeta]);

  /** 공유받은 주소로 들어오면 비어 있는 비교함을 이 병원들로 채워, 병원을 더 담을 때 이어지게 한다. */
  useEffect(() => {
    if (!base.data || base.isPlaceholderData) return;
    adoptBasket(
      orderHospitals(base.data.hospitals, ykihos).map((hospital) => ({
        ykiho: hospital.ykiho,
        name: hospital.name,
        itemCode: activeItem,
      })),
    );
  }, [base.data, base.isPlaceholderData, ykihos, activeItem, adoptBasket]);

  function handleRemove(ykiho: string) {
    const href = buildCompareHref(
      ykihos.filter((value) => value !== ykiho),
      item,
    );
    if (!startNavigation(href)) return;
    removeFromBasket(ykiho);
    router.replace(href, { scroll: false });
    regionRef.current?.focus({ preventScroll: true });
  }

  function renderBody() {
    if (!hasHospitals) return <CompareEmpty />;
    if (isHospitalMissing && (isChecking || remaining.length > 0)) {
      return <CompareSkeleton columns={ykihos.length} />;
    }
    if (hasCode(error, 'HOSPITAL_NOT_FOUND')) {
      return (
        <EmptyState
          icon={<Building2 />}
          title={tErrors('hospitalNotFound')}
          description={t('notFound.description')}
          action={
            <Button asChild variant="tint" size="md">
              <Link href={addHref}>{t('notFound.back')}</Link>
            </Button>
          }
        />
      );
    }
    if (error) {
      return (
        <EmptyState
          icon={<CircleAlert />}
          title={t('loadError')}
          description={tErrors(errorMessageKey(error))}
          action={
            <Button
              variant="tint"
              size="md"
              isLoading={base.isFetching || selected.isFetching}
              onClick={() => {
                if (base.isError) void base.refetch();
                else void selected.refetch();
              }}
            >
              {tActions('retry')}
            </Button>
          }
        />
      );
    }
    if (isPending) return <CompareSkeleton columns={ykihos.length} />;

    return (
      <CompareBody
        hospitals={hospitals}
        item={activeItem}
        itemRow={itemRow}
        itemName={itemName}
        basis={basis}
        settledBasis={settledBasis}
        summary={summary}
        dates={dates}
        otherItems={otherItems}
        truncatedCount={
          base.data?.truncated ? base.data.items.length : undefined
        }
        dropped={dropped}
        isItemMissing={isItemMissing}
        addHref={addHref}
        isCommonExpanded={isCommonExpanded}
        onToggleCommon={() => setIsCommonExpanded((value) => !value)}
        onRemove={handleRemove}
        regionRef={regionRef}
      />
    );
  }

  return (
    <>
      <CompareHeader
        item={activeItem}
        itemName={itemName}
        count={base.data && !error ? hospitals.length : null}
        summary={summary}
        isSummaryLoading={
          hasHospitals &&
          item != null &&
          (isPending || (itemRow != null && isVariantsPending)) &&
          !error
        }
        itemRow={itemRow}
        basis={basis}
        hospitals={hospitals}
      />
      <PageContainer className="flex flex-col gap-4 pt-2 pb-section md:max-w-2xl lg:max-w-page lg:pt-4">
        <MixedItemsNotice ykihos={ykihos} item={activeItem} />
        <div>{renderBody()}</div>
      </PageContainer>
    </>
  );
}
