type PageResponse<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
};

/** 여러 조건(분류 코드·시도)을 한 목록처럼 이어 붙일 때 지금 읽는 조건과 그 조건의 페이지다. */
export type StreamCursor = { stream: number; page: number };

/** 실제 조건 번호가 아닌 -1을 써서, 조건 순서를 바꿔 {stream: 0, page: 0}을 나중에 읽어도 겹치지 않게 한다. */
export const FIRST_PAGE: StreamCursor = { stream: -1, page: 0 };

export type MergedPage<T> = {
  content: T[];
  cursor: StreamCursor;
  totalPages: number;
  /** 조건별 전체 개수로, 첫 페이지에만 있다. */
  totals: number[];
  /** 조건별 첫 페이지에 가격 있는 항목이 있는지이며, 요약을 함께 받은 첫 페이지에만 있다. */
  priced?: boolean[];
  /** 조건을 읽는 순서로, 첫 페이지에만 있다. */
  order?: number[];
};

type FetchStreamPage<T> = (
  stream: number,
  page: number,
) => Promise<PageResponse<T>>;

/** 첫 페이지는 모든 조건의 첫 페이지를 함께 받아 전체 개수를 알고, 결과가 있는 첫 조건부터 보여 준다. */
export async function fetchMergedPage<T>(
  fetchPage: FetchStreamPage<T>,
  streamCount: number,
  cursor: StreamCursor,
  isPriced?: (item: T) => boolean,
): Promise<MergedPage<T>> {
  if (cursor.stream !== FIRST_PAGE.stream || cursor.page !== FIRST_PAGE.page) {
    const response = await fetchPage(cursor.stream, cursor.page);
    return { ...pick(response), cursor, totals: [] };
  }
  const responses = await Promise.all(
    Array.from({ length: streamCount }, (_, stream) => fetchPage(stream, 0)),
  );
  const priced = pricedStreamsOf(responses, isPriced);
  const order = streamOrder(streamCount, priced);
  const stream =
    order.find((index) => (responses[index]?.content.length ?? 0) > 0) ?? 0;
  const response = responses[stream];
  if (!response) throw new Error('fetchMergedPage needs at least one stream');
  return {
    ...pick(response),
    cursor: { stream, page: 0 },
    totals: responses.map(({ totalElements }) => totalElements),
    ...(priced && { priced, order }),
  };
}

function pricedStreamsOf<T>(
  responses: readonly PageResponse<T>[],
  isPriced?: (item: T) => boolean,
) {
  if (!isPriced) return undefined;
  return responses.map((response) => response.content.some(isPriced));
}

/** 항목을 빼지 않고 가격 있는 조건을 먼저 읽도록 순서만 바꾸므로 "더 보기"로 모든 항목에 닿는다. */
function streamOrder(streamCount: number, priced?: readonly boolean[]) {
  const all = Array.from({ length: streamCount }, (_, index) => index);
  if (!priced) return all;
  return [
    ...all.filter((index) => priced[index]),
    ...all.filter((index) => !priced[index]),
  ];
}

function pick<T>({ content, totalPages }: PageResponse<T>) {
  return { content, totalPages };
}

export function nextCursor<T>(
  lastPage: MergedPage<T>,
  allPages: MergedPage<T>[],
): StreamCursor | undefined {
  const { stream, page } = lastPage.cursor;
  if (page + 1 < lastPage.totalPages) return { stream, page: page + 1 };
  const totals = allPages[0]?.totals ?? [];
  const order =
    allPages[0]?.order ?? streamOrder(totals.length, allPages[0]?.priced);
  const next = order
    .slice(order.indexOf(stream) + 1)
    .find((index) => (totals[index] ?? 0) > 0);
  return next === undefined ? undefined : { stream: next, page: 0 };
}
