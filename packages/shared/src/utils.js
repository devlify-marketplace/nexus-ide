"use strict";
/**
 * @nexus/shared — Utility Functions
 *
 * General-purpose helpers used across all Nexus IDE packages.
 * These are pure functions with no side effects.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.isDefined = exports.isArray = exports.isObject = exports.isBoolean = exports.isNumber = exports.isString = exports.unique = exports.groupBy = exports.truncate = exports.toKebabCase = exports.toCamelCase = exports.deepClone = exports.deepMerge = exports.throttle = exports.debounce = exports.withTimeout = exports.withRetry = exports.sleep = void 0;
// ─── Async Utilities ──────────────────────────────────────────────────────────
/**
 * Creates a promise that resolves after the given number of milliseconds.
 */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
exports.sleep = sleep;
/**
 * Retries an async operation up to `maxAttempts` times with exponential backoff.
 */
const withRetry = async (fn, maxAttempts = 3, baseDelayMs = 500) => {
    let lastError;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            return await fn();
        }
        catch (error) {
            lastError = error instanceof Error ? error : new Error(String(error));
            if (attempt < maxAttempts) {
                await (0, exports.sleep)(baseDelayMs * Math.pow(2, attempt - 1));
            }
        }
    }
    throw lastError;
};
exports.withRetry = withRetry;
/**
 * Wraps a promise with a timeout. Throws if the promise does not settle within `ms`.
 */
const withTimeout = (promise, ms, label = 'Operation') => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    promise.then((value) => {
        clearTimeout(timer);
        resolve(value);
    }, (error) => {
        clearTimeout(timer);
        reject(error);
    });
});
exports.withTimeout = withTimeout;
// ─── Debounce / Throttle ──────────────────────────────────────────────────────
/**
 * Returns a debounced version of the given function.
 */
const debounce = (fn, waitMs) => {
    let timer = null;
    return (...args) => {
        if (timer !== null) {
            clearTimeout(timer);
        }
        timer = setTimeout(() => {
            timer = null;
            fn(...args);
        }, waitMs);
    };
};
exports.debounce = debounce;
/**
 * Returns a throttled version of the given function.
 */
const throttle = (fn, limitMs) => {
    let lastCall = 0;
    return (...args) => {
        const now = Date.now();
        if (now - lastCall >= limitMs) {
            lastCall = now;
            fn(...args);
        }
    };
};
exports.throttle = throttle;
// ─── Object Utilities ─────────────────────────────────────────────────────────
/**
 * Deep-merges source into target. Arrays in source replace arrays in target.
 */
const deepMerge = (target, source) => {
    const result = { ...target };
    for (const key of Object.keys(source)) {
        const srcVal = source[key];
        const tgtVal = result[key];
        if (srcVal !== null &&
            typeof srcVal === 'object' &&
            !Array.isArray(srcVal) &&
            tgtVal !== null &&
            typeof tgtVal === 'object' &&
            !Array.isArray(tgtVal)) {
            result[key] = (0, exports.deepMerge)(tgtVal, srcVal);
        }
        else if (srcVal !== undefined) {
            result[key] = srcVal;
        }
    }
    return result;
};
exports.deepMerge = deepMerge;
/**
 * Creates a deep clone of a JSON-serializable value.
 */
const deepClone = (value) => JSON.parse(JSON.stringify(value));
exports.deepClone = deepClone;
// ─── String Utilities ─────────────────────────────────────────────────────────
/** Converts a string to camelCase. */
const toCamelCase = (str) => str.replace(/[-_\s]+(.)/g, (_, char) => char.toUpperCase());
exports.toCamelCase = toCamelCase;
/** Converts a string to kebab-case. */
const toKebabCase = (str) => str
    .replace(/([A-Z])/g, '-$1')
    .replace(/[\s_]+/g, '-')
    .toLowerCase()
    .replace(/^-/, '');
exports.toKebabCase = toKebabCase;
/** Truncates a string with an ellipsis at maxLength. */
const truncate = (str, maxLength) => str.length > maxLength ? `${str.slice(0, maxLength - 3)}...` : str;
exports.truncate = truncate;
// ─── Array Utilities ──────────────────────────────────────────────────────────
/** Groups an array of items by a key selector. */
const groupBy = (items, keySelector) => {
    return items.reduce((acc, item) => {
        const key = keySelector(item);
        if (!acc[key]) {
            acc[key] = [];
        }
        acc[key].push(item);
        return acc;
    }, {});
};
exports.groupBy = groupBy;
/** Returns unique values from an array, preserving order. */
const unique = (arr, keyFn) => {
    if (!keyFn) {
        return [...new Set(arr)];
    }
    const seen = new Set();
    return arr.filter((item) => {
        const key = keyFn(item);
        if (seen.has(key)) {
            return false;
        }
        seen.add(key);
        return true;
    });
};
exports.unique = unique;
// ─── Type Guards ──────────────────────────────────────────────────────────────
const isString = (val) => typeof val === 'string';
exports.isString = isString;
const isNumber = (val) => typeof val === 'number';
exports.isNumber = isNumber;
const isBoolean = (val) => typeof val === 'boolean';
exports.isBoolean = isBoolean;
const isObject = (val) => val !== null && typeof val === 'object' && !Array.isArray(val);
exports.isObject = isObject;
const isArray = (val) => Array.isArray(val);
exports.isArray = isArray;
const isDefined = (val) => val !== undefined && val !== null;
exports.isDefined = isDefined;
//# sourceMappingURL=utils.js.map