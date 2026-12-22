import { dateTimeParts, expandPropertyEscapes } from './legacy-regexp';

/**
 * Chromium 56 (Tizen 4.0) gaps. Every shim is feature-tested and does nothing
 * on newer engines. Keep this list to APIs the TV code actually uses.
 */
const define = (target: object, name: string, value: unknown) =>
    Object.defineProperty(target, name, {
        value,
        configurable: true,
        writable: true,
    });

if (typeof Promise.prototype.finally !== 'function') {
    define(
        Promise.prototype,
        'finally',
        function (this: Promise<unknown>, callback?: (() => unknown) | null) {
            if (typeof callback !== 'function')
                return this.then(callback, callback);
            return this.then(
                (value) => Promise.resolve(callback()).then(() => value),
                (error) =>
                    Promise.resolve(callback()).then(() => {
                        throw error;
                    })
            );
        }
    );
}

if (typeof String.prototype.padStart !== 'function') {
    define(
        String.prototype,
        'padStart',
        function (this: string, length: number, fill = ' ') {
            const text = String(this);
            const missing = length - text.length;
            if (missing <= 0 || !fill) return text;
            let pad = '';
            while (pad.length < missing) pad += fill;
            return pad.slice(0, missing) + text;
        }
    );
}

type AbortListener = (event: Event) => void;

const abortError = () =>
    new DOMException('The operation was aborted.', 'AbortError');

class LegacyAbortSignal {
    aborted = false;
    reason: unknown;
    onabort: AbortListener | null = null;
    private listeners: AbortListener[] = [];
    addEventListener(type: string, listener: AbortListener) {
        if (type === 'abort' && this.listeners.indexOf(listener) < 0)
            this.listeners.push(listener);
    }
    removeEventListener(type: string, listener: AbortListener) {
        if (type === 'abort')
            this.listeners = this.listeners.filter((l) => l !== listener);
    }
    throwIfAborted() {
        if (this.aborted) throw this.reason;
    }
    fire(reason: unknown) {
        if (this.aborted) return;
        this.aborted = true;
        this.reason = reason === undefined ? abortError() : reason;
        const event = { type: 'abort', target: this } as unknown as Event;
        if (this.onabort) this.onabort(event);
        this.listeners.slice().forEach((listener) => listener(event));
    }
}

class LegacyAbortController {
    signal = new LegacyAbortSignal();
    abort(reason?: unknown) {
        this.signal.fire(reason);
    }
}

if (typeof window.AbortController !== 'function') {
    define(window, 'AbortController', LegacyAbortController);
    define(window, 'AbortSignal', LegacyAbortSignal);
    // Chromium 56 fetch ignores `signal`: reject on abort so timeouts and
    // navigation cancels do not hang. ponytail: the network request itself is
    // not cancelled and a body already being read is not interrupted.
    const nativeFetch = window.fetch.bind(window);
    window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
        const signal = init?.signal as unknown as LegacyAbortSignal | undefined;
        if (!signal) return nativeFetch(input, init);
        if (signal.aborted) return Promise.reject(signal.reason);
        return new Promise<Response>((resolve, reject) => {
            const onAbort = () => reject(signal.reason);
            signal.addEventListener('abort', onAbort);
            nativeFetch(input, init)
                .then(resolve, reject)
                .then(() => signal.removeEventListener('abort', onAbort));
        });
    };
}

// `\p{…}` needs Chromium 64. Shared code builds such patterns at load time, so
// without this the whole bundle throws before the first render.
let needsPropertyEscapes = false;
try {
    new RegExp('\\p{L}', 'u');
} catch {
    needsPropertyEscapes = true;
}
if (needsPropertyEscapes) {
    const NativeRegExp = RegExp;
    const table = __TV_UNICODE_CLASSES__;
    const ShimRegExp = function (
        pattern?: string | RegExp,
        flags?: string
    ): RegExp {
        const fromRegExp = pattern instanceof NativeRegExp;
        let source = fromRegExp
            ? (pattern as RegExp).source
            : pattern === undefined
              ? ''
              : String(pattern);
        const finalFlags =
            flags !== undefined
                ? String(flags)
                : fromRegExp
                  ? (pattern as RegExp).flags
                  : '';
        if (finalFlags.indexOf('u') >= 0 && /\\[pP]\{/.test(source))
            source = expandPropertyEscapes(source, table);
        return new NativeRegExp(source, finalFlags);
    } as unknown as RegExpConstructor;
    (ShimRegExp as { prototype: unknown }).prototype = NativeRegExp.prototype;
    define(window, 'RegExp', ShimRegExp);
}

// Chromium 56 lacks formatToParts. ponytail: only the en-US numeric date-time
// shape used by the Xtream server clock; callers already apply `hour % 24`.
if (typeof Intl.DateTimeFormat.prototype.formatToParts !== 'function') {
    define(
        Intl.DateTimeFormat.prototype,
        'formatToParts',
        function (this: Intl.DateTimeFormat, date?: Date | number) {
            return dateTimeParts(
                new Intl.DateTimeFormat('en-US', {
                    timeZone: this.resolvedOptions().timeZone,
                    year: 'numeric',
                    month: 'numeric',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: 'numeric',
                    second: 'numeric',
                    hour12: false,
                }).format(date)
            );
        }
    );
}

// A TV without a debugger only shows black: surface a startup failure instead.
const showStartupError = (message: string) => {
    const app = document.getElementById('app');
    if (!app || app.firstChild) return;
    app.setAttribute(
        'style',
        'color:#fff;font:28px sans-serif;padding:48px;white-space:pre-wrap'
    );
    app.textContent = 'IPTVnator failed to start: ' + message;
};
window.addEventListener('error', (event) => showStartupError(event.message));
window.addEventListener('unhandledrejection', (event) =>
    showStartupError(String(event.reason))
);
