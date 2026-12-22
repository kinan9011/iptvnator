/**
 * Unicode properties the TV bundle may use in `\p{…}` regular expressions.
 * Chromium 56 (Tizen 4.0) rejects `\p{…}` (Chromium 64), so the build expands
 * them into plain ranges. A new property in shared code fails `verify-build`
 * until it is listed here.
 */
export const TV_UNICODE_PROPERTIES = ['L', 'Ll', 'N', 'M'];

const hex = (code: number) =>
    code <= 0xffff
        ? '\\u' + code.toString(16).padStart(4, '0')
        : '\\u{' + code.toString(16) + '}';

/** Class-body ranges (`A-Z…`) for each property, for `u`-flag regexes. */
export function unicodeClasses(names = TV_UNICODE_PROPERTIES) {
    const table: Record<string, string> = {};
    for (const name of names) {
        const property = new RegExp('^\\p{' + name + '}$', 'u');
        let ranges = '';
        let start = -1;
        for (let code = 0; code <= 0x110000; code++) {
            const hit =
                code < 0x110000 && property.test(String.fromCodePoint(code));
            if (hit && start < 0) start = code;
            if (!hit && start >= 0) {
                const end = code - 1;
                ranges +=
                    start === end ? hex(start) : hex(start) + '-' + hex(end);
                start = -1;
            }
        }
        table[name] = ranges;
    }
    return table;
}
