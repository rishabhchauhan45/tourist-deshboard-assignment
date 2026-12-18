// Core simulated API runner supporting 200-1500ms latency, ~10% transient failure rate, and AbortSignal

const DEFAULT_CONFIG = {
  minDelayMs: 200,
  maxDelayMs: 1500,
  failureRate: 0.1,
};

export function getApiConfig() {
  if (typeof window !== 'undefined' && window.__AORBO_API_CONFIG__) {
    return { ...DEFAULT_CONFIG, ...window.__AORBO_API_CONFIG__ };
  }
  return DEFAULT_CONFIG;
}

export function setApiConfig(partial) {
  if (typeof window !== 'undefined') {
    window.__AORBO_API_CONFIG__ = { ...getApiConfig(), ...partial };
  }
}

export function delayWithSignal(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      const abortErr = new DOMException('Request aborted', 'AbortError');
      reject(abortErr);
      return;
    }

    const timer = setTimeout(() => {
      if (signal && onAbort) {
        signal.removeEventListener('abort', onAbort);
      }
      resolve();
    }, ms);

    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Request aborted', 'AbortError'));
    };

    if (signal) {
      signal.addEventListener('abort', onAbort, { once: true });
    }
  });
}

/**
 * Simulate an async API call returning { success: true, data } or { success: false, message, statusCode }.
 */
export async function simulateApiCall(endpointLabel, handler, { signal, skipRandomFailure = false } = {}) {
  const { minDelayMs, maxDelayMs, failureRate } = getApiConfig();
  const delayMs = Math.floor(minDelayMs + Math.random() * Math.max(0, maxDelayMs - minDelayMs));

  await delayWithSignal(delayMs, signal);

  if (!skipRandomFailure && Math.random() < failureRate) {
    return {
      success: false,
      statusCode: 503,
      message: `Simulated network timeout while calling ${endpointLabel}. Please retry.`,
    };
  }

  try {
    const result = await handler();
    if (result && result.__httpError) {
      return {
        success: false,
        statusCode: result.statusCode || 400,
        message: result.message || 'Request failed.',
      };
    }
    return {
      success: true,
      data: result,
    };
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    return {
      success: false,
      statusCode: 500,
      message: err?.message || `Unexpected error on ${endpointLabel}.`,
    };
  }
}
