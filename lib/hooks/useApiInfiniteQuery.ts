"use client";
import { useCallback, useMemo } from "react";
import {
  useInfiniteQuery,
  UseInfiniteQueryOptions,
} from "@tanstack/react-query";
import { AxiosError } from "axios";

type TApiError = AxiosError<{ message: string; [key: string]: any }>;

/** Shape of every paged list the API returns */
export interface IPagedResponse<TItem> {
  data: {
    meta: { page: number; limit: number; total: number };
    result: TItem[];
  };
}

/**
 * Generic infinite list hook: loads a paged API list page after page.
 * Use it together with components/shared/InfiniteScroll.
 *
 * @param queryKey - Unique key. Must contain every filter in `params`, and must
 *   differ from the key of a normal (single page) query for the same list
 * @param apiFn - API function that takes the params plus `page`
 * @param params - Request parameters without `page`. Sort by a unique field last
 *   (e.g. "-createdAt,_id"), otherwise items can repeat or go missing between pages
 * @param options - Optional query options
 */
export const useApiInfiniteQuery = <
  TItem extends { _id: string },
  TRequest extends { page?: number },
>(
  queryKey: unknown[],
  apiFn: (params: TRequest) => Promise<IPagedResponse<TItem>>,
  params: Omit<TRequest, "page">,
  options?: Omit<
    UseInfiniteQueryOptions<IPagedResponse<TItem>, TApiError>,
    "queryKey" | "queryFn" | "getNextPageParam"
  >,
) => {
  const query = useInfiniteQuery<IPagedResponse<TItem>, TApiError>({
    queryKey,
    queryFn: ({ pageParam = 1 }) =>
      apiFn({ ...params, page: pageParam } as TRequest),
    // The server may cap `limit`, so use the values it sends back
    getNextPageParam: ({ data: { meta } }) =>
      meta.page * meta.limit < meta.total ? meta.page + 1 : undefined,
    refetchOnWindowFocus: false,
    ...options,
  });

  const { data, hasNextPage, isFetching, isError, fetchNextPage, refetch } =
    query;

  // One flat list; an item can't appear twice if the data changed between pages
  const items = useMemo(() => {
    const byId = new Map<string, TItem>();
    data?.pages.forEach((page) =>
      page.data.result.forEach((item) => {
        if (!byId.has(item._id)) byId.set(item._id, item);
      }),
    );
    return [...byId.values()];
  }, [data]);

  // Next page, or a retry after an error. Does nothing while a request is
  // running, so it never cancels a refetch
  const loadMore = useCallback(() => {
    if (isFetching) return;
    if (hasNextPage) fetchNextPage();
    else if (isError) refetch();
  }, [hasNextPage, isFetching, isError, fetchNextPage, refetch]);

  return {
    ...query,
    items,
    total: data?.pages[data.pages.length - 1]?.data.meta.total,
    loadMore,
  };
};
