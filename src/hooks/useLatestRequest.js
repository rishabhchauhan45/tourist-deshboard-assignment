import { useCallback, useEffect, useRef } from 'react';

/**
 * Ensures only the latest async request updates component state and aborts superseded requests.
 */
export function useLatestRequest() {
  const requestIdRef = useRef(0);
  const controllerRef = useRef(null);

  const startRequest = useCallback(() => {
    requestIdRef.current += 1;
    if (controllerRef.current) {
      controllerRef.current.abort();
    }
    const controller = new AbortController();
    controllerRef.current = controller;
    return {
      requestId: requestIdRef.current,
      signal: controller.signal,
      isLatest: () => requestIdRef.current === requestIdRef.current && !controller.signal.aborted,
    };
  }, []);

  const isCurrent = useCallback((reqId) => reqId === requestIdRef.current, []);

  useEffect(() => {
    return () => {
      if (controllerRef.current) {
        controllerRef.current.abort();
      }
    };
  }, []);

  return { startRequest, isCurrent };
}
