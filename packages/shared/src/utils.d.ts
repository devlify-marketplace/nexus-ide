/**
 * @nexus/shared — Utility Functions
 *
 * General-purpose helpers used across all Nexus IDE packages.
 * These are pure functions with no side effects.
 */
/**
 * Creates a promise that resolves after the given number of milliseconds.
 */
export declare const sleep: (ms: number) => Promise<void>;
/**
 * Retries an async operation up to `maxAttempts` times with exponential backoff.
 */
export declare const withRetry: <T>(fn: () => Promise<T>, maxAttempts?: number, baseDelayMs?: number) => Promise<T>;
/**
 * Wraps a promise with a timeout. Throws if the promise does not settle within `ms`.
 */
export declare const withTimeout: <T>(promise: Promise<T>, ms: number, label?: string) => Promise<T>;
/**
 * Returns a debounced version of the given function.
 */
export declare const debounce: <T extends (...args: unknown[]) => unknown>(fn: T, waitMs: number) => ((...args: Parameters<T>) => void);
/**
 * Returns a throttled version of the given function.
 */
export declare const throttle: <T extends (...args: unknown[]) => unknown>(fn: T, limitMs: number) => ((...args: Parameters<T>) => void);
/**
 * Deep-merges source into target. Arrays in source replace arrays in target.
 */
export declare const deepMerge: <T extends Record<string, unknown>>(target: T, source: Partial<T>) => T;
/**
 * Creates a deep clone of a JSON-serializable value.
 */
export declare const deepClone: <T>(value: T) => T;
/** Converts a string to camelCase. */
export declare const toCamelCase: (str: string) => string;
/** Converts a string to kebab-case. */
export declare const toKebabCase: (str: string) => string;
/** Truncates a string with an ellipsis at maxLength. */
export declare const truncate: (str: string, maxLength: number) => string;
/** Groups an array of items by a key selector. */
export declare const groupBy: <T, K extends string>(items: T[], keySelector: (item: T) => K) => Record<K, T[]>;
/** Returns unique values from an array, preserving order. */
export declare const unique: <T>(arr: T[], keyFn?: (item: T) => unknown) => T[];
export declare const isString: (val: unknown) => val is string;
export declare const isNumber: (val: unknown) => val is number;
export declare const isBoolean: (val: unknown) => val is boolean;
export declare const isObject: (val: unknown) => val is Record<string, unknown>;
export declare const isArray: <T>(val: unknown) => val is T[];
export declare const isDefined: <T>(val: T | undefined | null) => val is T;
//# sourceMappingURL=utils.d.ts.map