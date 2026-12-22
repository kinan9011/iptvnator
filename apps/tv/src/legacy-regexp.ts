/** Pure helpers for the Chromium 56 shims in `legacy-polyfills.ts`. */

export type UnicodeTable = Record<string, string>;

/**
 * Rewrites `\p{X}` / `\P{X}` into explicit ranges. Only for patterns compiled
 * with the `u` flag (which the caller keeps, so `\u{…}` and `i` still work).
 */
export function expandPropertyEscapes(
    source: string,
    table: UnicodeTable
): string {
    let out = '';
    let inClass = false;
    for (let i = 0; i < source.length; i++) {
        const ch = source[i];
        if (ch === '\\') {
            const kind = source[i + 1];
            if ((kind === 'p' || kind === 'P') && source[i + 2] === '{') {
                const end = source.indexOf('}', i + 3);
                const name = source.slice(i + 3, end);
                const ranges = table[name];
                if (
                    end < 0 ||
                    ranges === undefined ||
                    (kind === 'P' && inClass)
                )
                    throw new SyntaxError(
                        'Unsupported Unicode escape \\' +
                            kind +
                            '{' +
                            name +
                            '} on this TV engine'
                    );
                out += inClass
                    ? ranges
                    : (kind === 'p' ? '[' : '[^') + ranges + ']';
                i = end;
                continue;
            }
            out += ch + (kind === undefined ? '' : kind);
            i++;
            continue;
        }
        if (inClass) {
            if (ch === ']') inClass = false;
        } else if (ch === '[') {
            inClass = true;
        }
        out += ch;
    }
    return out;
}

/** Maps `en-US` numeric `M/D/YYYY, H:MM:SS` output to `formatToParts` parts. */
export function dateTimeParts(formatted: string) {
    const match = /^(\d+)\/(\d+)\/(\d+),?\s+(\d+):(\d+):(\d+)/.exec(formatted);
    if (!match) throw new RangeError('Unsupported date format: ' + formatted);
    return ['month', 'day', 'year', 'hour', 'minute', 'second'].map(
        (type, index) => ({ type, value: match[index + 1] })
    );
}
