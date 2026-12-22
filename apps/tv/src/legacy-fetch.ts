/**
 * Chromium 56 (Tizen 4.0) fetch ignores `signal`. Reject on abort, both while
 * waiting for the headers and while reading the body, so timeouts and
 * navigation cancels do not hang. shortcut: the network request itself is not
 * cancelled, only the wait for it; no caller needs the bandwidth back yet.
 */
export function abortableFetch(nativeFetch: typeof fetch): typeof fetch {
    return (input, init) => {
        const signal = init?.signal;
        if (!signal) return nativeFetch(input, init);
        if (signal.aborted) return Promise.reject(signal.reason);
        const abortable = <T>(work: Promise<T>) =>
            new Promise<T>((resolve, reject) => {
                const onAbort = () => reject(signal.reason);
                const done = () => signal.removeEventListener('abort', onAbort);
                if (signal.aborted) onAbort();
                else signal.addEventListener('abort', onAbort);
                work.then(
                    (value) => {
                        done();
                        resolve(value);
                    },
                    (error) => {
                        done();
                        reject(error);
                    }
                );
            });
        return abortable(nativeFetch(input, init)).then((response) => {
            for (const name of [
                'arrayBuffer',
                'blob',
                'formData',
                'json',
                'text',
            ] as const) {
                const read = response[name];
                if (typeof read === 'function')
                    Object.defineProperty(response, name, {
                        value: () => abortable<unknown>(read.call(response)),
                        configurable: true,
                    });
            }
            return response;
        });
    };
}
