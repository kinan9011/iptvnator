import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { unicodeClasses } from './unicode-classes.ts';
import { dateTimeParts, expandPropertyEscapes } from './src/legacy-regexp.ts';
import { verifyTvBundle } from './build-check.mjs';

const table = unicodeClasses();
const samples = [
    'Movie Title 2024',
    'Café déjà vu',
    'Сезон 2 серия 10',
    'Ελληνικά ς Σ',
    '日本語のタイトル 한국어',
    'é combining',
    'a-b_c.d: [x] (y) |FR|',
    '𝒜𝓑 astral 𐐀',
    '١٢٣ ४५६ 789',
];
const patterns = [
    ['[^\\p{L}\\p{N}]+', 'gu'],
    ['[^\\p{L}\\p{N}\\p{M}]+', 'gu'],
    ['(?:^|[^\\p{L}])(\\d{1,2})(?!\\d)', 'iu'],
    ['season(?!\\p{L})', 'iu'],
    ['\\p{Ll}', 'u'],
    ['\\p{L}+', 'gu'],
    ['\\\\p\\p{N}', 'u'],
];

test('expanded property escapes match like native regular expressions', () => {
    for (const [source, flags] of patterns) {
        const expanded = expandPropertyEscapes(source, table);
        assert.doesNotMatch(expanded.replace(/\\\\/g, ''), /\\[pP]\{/);
        const native = new RegExp(source, flags);
        const shimmed = new RegExp(expanded, flags);
        for (const text of samples) {
            assert.deepEqual(
                text.match(shimmed),
                text.match(native),
                source + ' on ' + text
            );
        }
    }
});

test('unsupported property escapes fail loudly', () => {
    assert.throws(
        () => expandPropertyEscapes('\\p{Script=Han}', table),
        /Script=Han/
    );
    assert.throws(() => expandPropertyEscapes('[\\P{L}]', table), SyntaxError);
});

test('formatToParts fallback maps en-US numeric date and time', () => {
    assert.deepEqual(dateTimeParts('11/13/2026, 24:05:09'), [
        { type: 'month', value: '11' },
        { type: 'day', value: '13' },
        { type: 'year', value: '2026' },
        { type: 'hour', value: '24' },
        { type: 'minute', value: '05' },
        { type: 'second', value: '09' },
    ]);
    assert.throws(() => dateTimeParts('nope'), RangeError);
});

test('bundle check rejects Unicode properties the shim cannot expand', (t) => {
    const base = mkdtempSync(join(tmpdir(), 'tv-bundle-'));
    t.after(() => rmSync(base, { recursive: true, force: true }));
    mkdirSync(join(base, 'assets'));
    writeFileSync(
        join(base, 'index.html'),
        '<script defer src="./assets/a.js"></script>'
    );
    const bundle = (body) =>
        writeFileSync(join(base, 'assets/a.js'), 'RegExp(`' + body + '`,`u`);');
    bundle('\\\\p{L}');
    assert.ok(verifyTvBundle(base) > 0);
    bundle('\\\\p{Script=Han}');
    assert.throws(() => verifyTvBundle(base), /Script=Han/);
});

test('bundle check rejects APIs and selectors newer than Chromium 56', (t) => {
    const base = mkdtempSync(join(tmpdir(), 'tv-bundle-'));
    t.after(() => rmSync(base, { recursive: true, force: true }));
    mkdirSync(join(base, 'assets'));
    writeFileSync(
        join(base, 'index.html'),
        '<script defer src="./assets/a.js"></script>'
    );
    const bundle = (code) => writeFileSync(join(base, 'assets/a.js'), code);
    for (const code of [
        'a.scrollTo(0,0);',
        'a?.scrollBy(0,1);',
        'new ResizeObserver(a);',
        'a.querySelector(`[b]:not(:focus):not(:focus-within)`);',
        'a.matches(":focus-within > b");',
        'c=`.r:focus-within>.p{opacity:1}`;',
        'c=`.r:not(:focus-within){opacity:1}.r:not([data-tv-focus-within]){opacity:1}`;',
    ]) {
        bundle(code);
        assert.throws(() => verifyTvBundle(base), undefined, code);
    }
    bundle(
        'a.querySelector(`:focus-within`);c=`.r:focus-within>.p{opacity:1}.r[data-tv-focus-within]>.p{opacity:1}`;'
    );
    assert.ok(verifyTvBundle(base) > 0);
    bundle(
        'c=`.r:focus-within>.p:not(:focus-within){opacity:1}.r[data-tv-focus-within]>.p:not([data-tv-focus-within]){opacity:1}`;'
    );
    assert.ok(verifyTvBundle(base) > 0);
});
