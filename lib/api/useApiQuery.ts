import { useEffect, useState } from "react";

type Fetcher<T> = (signal: AbortSignal) => Promise<T>;

interface Result<T> {
  fetcher: Fetcher<T>;
  data?: T;
  error?: unknown;
}

/**
 * `fetcher` 가 바뀔 때마다 다시 요청한다. 호출부에서 useCallback 으로 감싸서 넘긴다.
 * 새 요청이 진행되는 동안에는 직전 data 를 그대로 돌려준다(토글 시 화면 깜빡임 방지).
 */
export function useApiQuery<T>(fetcher: Fetcher<T> | null) {
  const [result, setResult] = useState<Result<T> | null>(null);
  const [lastData, setLastData] = useState<T>();

  useEffect(() => {
    if (!fetcher) return;
    const controller = new AbortController();
    fetcher(controller.signal).then(
      (data) => {
        setResult({ fetcher, data });
        setLastData(data);
      },
      (error) => {
        if (!controller.signal.aborted) setResult({ fetcher, error });
      },
    );
    return () => controller.abort();
  }, [fetcher]);

  const isCurrent = fetcher !== null && result?.fetcher === fetcher;
  return {
    data: lastData,
    error: isCurrent ? result.error : undefined,
    isLoading: fetcher !== null && !isCurrent,
  };
}
