/**
 * @nexus/shared — Utility Functions
 *
 * General-purpose helpers used across all Nexus IDE packages.
 * These are pure functions with no side effects.
 */

// ─── Async Utilities ──────────────────────────────────────────────────────────

/**
 * Creates a promise that resolves after the given number of milliseconds.
 */
export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Retries an async operation up to `maxAttempts` times with exponential backoff.
 */
export const withRetry = async <T>(
  fn: () => Promise<T>,
  maxAttempts = 3,
  baseDelayMs = 500
): Promise<T> => {
  let lastError: Error | undefined;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (attempt < maxAttempts) {
        await sleep(baseDelayMs * Math.pow(2, attempt - 1));
      }
    }
  }
  throw lastError;
};

/**
 * Wraps a promise with a timeout. Throws if the promise does not settle within `ms`.
 */
export const withTimeout = <T>(promise: Promise<T>, ms: number, label = 'Operation'): Promise<T> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });

// ─── Debounce / Throttle ──────────────────────────────────────────────────────

/**
 * Returns a debounced version of the given function.
 */
export const debounce = <T extends (...args: unknown[]) => unknown>(
  fn: T,
  waitMs: number
): ((...args: Parameters<T>) => void) => {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return (...args: Parameters<T>) => {
    if (timer !== null) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      timer = null;
      fn(...args);
    }, waitMs);
  };
};

/**
 * Returns a throttled version of the given function.
 */
export const throttle = <T extends (...args: unknown[]) => unknown>(
  fn: T,
  limitMs: number
): ((...args: Parameters<T>) => void) => {
  let lastCall = 0;
  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastCall >= limitMs) {
      lastCall = now;
      fn(...args);
    }
  };
};

// ─── Object Utilities ─────────────────────────────────────────────────────────

/**
 * Deep-merges source into target. Arrays in source replace arrays in target.
 */
export const deepMerge = <T extends Record<string, unknown>>(target: T, source: Record<string, unknown>): T => {
  const result = { ...target };
  for (const key of Object.keys(source) as Array<keyof T>) {
    const srcVal = source[key as string];
    const tgtVal = result[key];
    if (
      srcVal !== null &&
      typeof srcVal === 'object' &&
      !Array.isArray(srcVal) &&
      tgtVal !== null &&
      typeof tgtVal === 'object' &&
      !Array.isArray(tgtVal)
    ) {
      result[key] = deepMerge(
        tgtVal as Record<string, unknown>,
        srcVal as Record<string, unknown>
      ) as T[keyof T];
    } else if (srcVal !== undefined) {
      result[key] = srcVal as T[keyof T];
    }
  }
  return result;
};

/**
 * Recursively freezes an object and all nested objects.
 * Returns the same object reference, deeply frozen.
 */
export const deepFreeze = <T>(obj: T): T => {
  if (obj === null || typeof obj !== 'object') return obj;
  Object.freeze(obj);
  for (const key of Object.keys(obj as Record<string, unknown>)) {
    const val = (obj as Record<string, unknown>)[key];
    if (val !== null && typeof val === 'object' && !Object.isFrozen(val)) {
      deepFreeze(val);
    }
  }
  return obj;
};

/**
 * Creates a deep clone of a JSON-serializable value.
 */
export const deepClone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

// ─── String Utilities ─────────────────────────────────────────────────────────

/** Converts a string to camelCase. */
export const toCamelCase = (str: string): string =>
  str.replace(/[-_\s]+(.)/g, (_, char: string) => char.toUpperCase());

/** Converts a string to kebab-case. */
export const toKebabCase = (str: string): string =>
  str
    .replace(/([A-Z])/g, '-$1')
    .replace(/[\s_]+/g, '-')
    .toLowerCase()
    .replace(/^-/, '');

/** Truncates a string with an ellipsis at maxLength. */
export const truncate = (str: string, maxLength: number): string =>
  str.length > maxLength ? `${str.slice(0, maxLength - 3)}...` : str;

// ─── Array Utilities ──────────────────────────────────────────────────────────

/** Groups an array of items by a key selector. */
export const groupBy = <T, K extends string>(
  items: T[],
  keySelector: (item: T) => K
): Record<K, T[]> => {
  return items.reduce(
    (acc, item) => {
      const key = keySelector(item);
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(item);
      return acc;
    },
    {} as Record<K, T[]>
  );
};

/** Returns unique values from an array, preserving order. */
export const unique = <T>(arr: T[], keyFn?: (item: T) => unknown): T[] => {
  if (!keyFn) {
    return [...new Set(arr)];
  }
  const seen = new Set<unknown>();
  return arr.filter((item) => {
    const key = keyFn(item);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
};

// ─── Type Guards ──────────────────────────────────────────────────────────────

export const isString = (val: unknown): val is string => typeof val === 'string';
export const isNumber = (val: unknown): val is number => typeof val === 'number';
export const isBoolean = (val: unknown): val is boolean => typeof val === 'boolean';
export const isObject = (val: unknown): val is Record<string, unknown> =>
  val !== null && typeof val === 'object' && !Array.isArray(val);
export const isArray = <T>(val: unknown): val is T[] => Array.isArray(val);
export const isDefined = <T>(val: T | undefined | null): val is T =>
  val !== undefined && val !== null;
