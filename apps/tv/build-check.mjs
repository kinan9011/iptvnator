import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { strict as assert } from 'node:assert';
import { TV_UNICODE_PROPERTIES } from './unicode-classes.ts';

const require = createRequire(import.meta.url);
const parser = createRequire(require.resolve('eslint'))('espree');

export function verifyTvBundle(base) {
    const html = readFileSync(base + '/index.html', 'utf8');
    assert.match(html, /<script defer src="\.\/assets\/[^"]+\.js"/);
    assert.doesNotMatch(html, /type="module"|modulepreload|crossorigin/);
    const scripts = readdirSync(base + '/assets').filter((file) =>
        file.endsWith('.js')
    );
    assert.equal(
        scripts.length,
        1,
        'TV must ship one classic JavaScript bundle'
    );
    const code = readFileSync(base + '/assets/' + scripts[0], 'utf8');
    parser.parse(code, { ecmaVersion: 2017 });
    assert.doesNotMatch(
        code,
        /\bglobalThis\b|Object\.fromEntries|\.flatMap\(|\.replaceAll\(|Promise\.allSettled|\.flat\(|\.matchAll\(|\.trim(?:Start|End)\(|AbortSignal\.(?:timeout|any)|new URLSearchParams\(\s*\{/
    );
    // DOM methods newer than Chromium 56 (`scrollTo` is 61).
    assert.doesNotMatch(
        code,
        /\.(?:scroll(?:To|By)|replaceChildren|toggleAttribute)\(|\bnew ResizeObserver\b/
    );
    // Chromium 56 rejects `:focus-within`. A selector query must not use it…
    assert.doesNotMatch(
        code,
        /(?:querySelector(?:All)?|closest|matches)\(\s*[`'"](?:[^`'"]+:focus-within|:focus-within[^`'"])/
    );
    // …and every CSS rule that does needs its attribute twin.
    for (const [, list] of code.matchAll(/([^{}`]*:focus-within[^{}`]*)\{/g))
        for (const selector of list.split(',')) {
            // On newer engines the attribute is never set, so the twin of a
            // rule that only negates it would match everything.
            assert.ok(
                !selector.includes(':focus-within') ||
                    selector
                        .replace(/:not\([^()]*\)/g, '')
                        .includes(':focus-within'),
                'Negated :focus-within needs a positive one too: ' + selector
            );
            assert.ok(
                !selector.includes(':focus-within') ||
                    code.includes(
                        selector
                            .split(':focus-within')
                            .join('[data-tv-focus-within]')
                    ),
                'No :focus-within fallback for ' + selector
            );
        }
    // Chromium 56 rejects \p{…}: every property must be expanded at runtime.
    for (const [, name] of code.matchAll(/\\{1,2}[pP]\{([^}]+)\}/g))
        assert.ok(
            TV_UNICODE_PROPERTIES.includes(name),
            'Unicode property \\p{' +
                name +
                '} is not supported by the TV legacy shim'
        );
    return Buffer.byteLength(code);
}
