"use client";
import React, { useEffect, useRef } from "react";

interface InfiniteScrollProps {
  children: React.ReactNode;
  /** Are there more items to load? */
  hasMore: boolean;
  /** Called when the end of the list comes near. Must ignore calls while loading */
  onLoadMore: () => void;
  /** Is the next page loading? Shows `loader` */
  isLoadingMore?: boolean;
  /** Did loading fail? Shows a retry button instead of loading again by itself */
  isError?: boolean;
  /** Shown below the list while the next page loads */
  loader?: React.ReactNode;
  /** Shown when everything is loaded */
  endMessage?: React.ReactNode;
  errorText?: string;
  retryText?: string;
  /** Start loading this many pixels before the end */
  offset?: number;
  className?: string;
}

// The dashboard scrolls inside its own panel, other pages scroll the window
const getScrollParent = (element: HTMLElement): HTMLElement | null => {
  let parent = element.parentElement;
  while (parent && parent !== document.body) {
    if (/(auto|scroll)/.test(getComputedStyle(parent).overflowY)) return parent;
    parent = parent.parentElement;
  }
  return null;
};

/**
 * Loads more items when the user scrolls near the end of a list.
 * Works around any list; pairs with lib/hooks/useApiInfiniteQuery:
 *
 * <InfiniteScroll
 *   hasMore={!!hasNextPage}
 *   onLoadMore={loadMore}
 *   isLoadingMore={isFetchingNextPage}
 *   isError={isError}
 *   loader={<MySkeleton />}
 * >
 *   {items.map((item) => <MyCard key={item._id} item={item} />)}
 * </InfiniteScroll>
 */
const InfiniteScroll = ({
  children,
  hasMore,
  onLoadMore,
  isLoadingMore = false,
  isError = false,
  loader = null,
  endMessage = null,
  errorText = "Caricamento non riuscito.",
  retryText = "Riprova",
  offset = 400,
  className,
}: InfiniteScrollProps) => {
  const endRef = useRef<HTMLDivElement>(null);

  // A new observer always reports the current position first. So when a page has
  // loaded and the end is still visible, the next page loads without scrolling.
  useEffect(() => {
    const end = endRef.current;
    if (!end || !hasMore || isLoadingMore || isError) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) onLoadMore();
      },
      { root: getScrollParent(end), rootMargin: `0px 0px ${offset}px 0px` },
    );
    observer.observe(end);
    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, isError, onLoadMore, offset]);

  return (
    <div className={className} aria-busy={isLoadingMore}>
      {children}
      {isLoadingMore && loader}
      {isError && !isLoadingMore && (
        <div role="alert" className="text-center py-6 space-y-3">
          <p className="text-gray-700">{errorText}</p>
          <button
            type="button"
            onClick={onLoadMore}
            className="px-5 py-2 rounded-full bg-primary-500 hover:bg-primary-600 text-white font-medium cursor-pointer focus-visible:ring-2 focus-visible:ring-offset-2"
          >
            {retryText}
          </button>
        </div>
      )}
      {!hasMore && !isError && !isLoadingMore && endMessage}
      <div ref={endRef} aria-hidden="true" className="h-px" />
    </div>
  );
};

export default InfiniteScroll;
