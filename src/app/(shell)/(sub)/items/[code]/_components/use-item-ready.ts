'use client';

import { useQuery } from '@tanstack/react-query';

import { npayQueries } from '@/features/npay/queries';
import { ApiError } from '@/lib/api/errors';

export function isItemNotFound(error: unknown) {
  return error instanceof ApiError && error.status === 404;
}

/** 항목을 확인한 뒤에 가격을 불러, 없는 코드면 요청 하나로 끝나게 한다. */
export function useItemReady(code: string) {
  const { isSuccess, isError, error } = useQuery(npayQueries.detail(code));
  return isSuccess || (isError && !isItemNotFound(error));
}
