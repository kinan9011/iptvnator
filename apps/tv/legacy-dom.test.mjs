import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { installLegacyDom } from './src/legacy-dom.ts';
import { abortableFetch } from './src/legacy-fetch.ts';
import { focusWithinFallback } from './focus-within-css.ts';

const require = createRequire(import.meta.url);
const postcss = createRequire(require.resolve('vite'))('postcss');

/** A page that behaves like Chromium 56: old scroll, focus and selectors. */
function oldPage(t) {
    const dom = new JSDOM('<main><div id="box"><button></button></div></main>');
    t.after(() => dom.window.close());
    const { window } = dom;
    const { document } = window;
    Object.defineProperty(document.documentElement, 'style', { value: {} });
    const calls = [];
    window.Element.prototype.scrollIntoView = (arg) => calls.push(arg);
    const focus = window.HTMLElement.prototype.focus;
    window.HTMLElement.prototype.focus = function () {
        focus.call(this);
        // The engine's own focus scrolling.
        if (this.parentElement) this.parentElement.scrollTop += 500;
    };
    document.querySelector = () => {
        throw new SyntaxError(':focus-within');
    };
    installLegacyDom(window);
    const box = document.getElementById('box');
    const button = box.firstChild;
    return { window, document, box, button, calls };
}

/** A 1000x400 scroll box at 100,100 around one `top..bottom` button. */
function layout({ box, button }, top, height, scrollTop = 850) {
    box.style.overflowY = 'auto';
    box.style.overflowX = 'hidden';
    for (const [name, value] of [
        ['clientHeight', 400],
        ['clientWidth', 1000],
        ['scrollHeight', 4000],
        ['scrollWidth', 1000],
    ])
        Object.defineProperty(box, name, { value });
    box.scrollTop = scrollTop;
    box.getBoundingClientRect = () => ({ top: 100, left: 100 });
    button.getBoundingClientRect = () => ({
        top,
        bottom: top + height,
        left: 100,
        right: 300,
    });
}

test('scrollIntoView options scroll each axis like newer engines', (t) => {
    for (const [name, block, top, height, expected] of [
        ['visible stays', 'nearest', 150, 100, 850],
        ['covering stays', 'nearest', 50, 600, 850],
        ['above aligns to top', 'nearest', 40, 100, 790],
        ['below aligns to bottom', 'nearest', 460, 100, 910],
        ['tall below aligns to top', 'nearest', 200, 600, 950],
        ['tall above aligns to bottom', 'nearest', -400, 600, 550],
        ['start', 'start', 150, 100, 900],
        ['end', 'end', 150, 100, 600],
        ['center', 'center', 150, 100, 750],
    ]) {
        const page = oldPage(t);
        layout(page, top, height);
        page.button.scrollIntoView({ block });
        assert.equal(page.box.scrollTop, expected, name);
        assert.deepEqual(page.calls, [], name);
    }
    const page = oldPage(t);
    page.button.scrollIntoView();
    page.button.scrollIntoView(false);
    assert.deepEqual(page.calls, [undefined, false], 'booleans stay native');
});

test('focus with preventScroll keeps the scroll position', (t) => {
    const { box, button } = oldPage(t);
    box.scrollTop = 40;
    button.focus({ preventScroll: true });
    assert.equal(box.scrollTop, 40);
    button.blur();
    button.focus();
    assert.equal(box.scrollTop, 540, 'a plain focus still scrolls');
});

test('the focus-within attribute follows focus', (t) => {
    const { document, button } = oldPage(t);
    const marked = () =>
        document.querySelectorAll('[data-tv-focus-within]').length;
    button.focus();
    assert.equal(marked(), 5, 'button, box, main, body, html');
    button.blur();
    assert.equal(marked(), 0);
});

test('every :focus-within rule gets an attribute twin', async () => {
    const source =
        '@media (max-width: 9px) { a:focus-within b:not(:focus-within), .x { top: 0 } }';
    const { css } = await postcss([focusWithinFallback]).process(source, {
        from: undefined,
    });
    assert.match(
        css,
        /a\[data-tv-focus-within\] b:not\(\[data-tv-focus-within\]\), \.x \{ top: 0 \} \}$/
    );
    assert.ok(css.includes('a:focus-within b'));
});

test('every grid or contents rule has a fallback in legacy-layout.css', () => {
    const sources = new URL('./src/', import.meta.url);
    const rules = (file) => {
        const found = [];
        postcss
            .parse(readFileSync(new URL(file, sources), 'utf8'))
            .walkRules((rule) => found.push(rule));
        return found;
    };
    const fallbacks = new Set(
        rules('legacy-layout.css').flatMap((rule) => rule.selectors)
    );
    let checked = 0;
    for (const file of readdirSync(sources)) {
        if (!file.endsWith('.css') || file === 'legacy-layout.css') continue;
        for (const rule of rules(file))
            if (
                rule.nodes.some(
                    (node) =>
                        node.prop === 'display' &&
                        /^(inline-)?grid$|^contents$/.test(node.value)
                )
            )
                for (const selector of rule.selectors) {
                    checked++;
                    assert.ok(
                        fallbacks.has(selector),
                        `${file}: ${selector} needs a no-grid fallback`
                    );
                }
    }
    assert.ok(checked >= 8);
});

test('an abort ends the wait for headers and for every body read', async () => {
    const never = () => new Promise(() => undefined);
    const stalled = () => ({
        arrayBuffer: never,
        blob: never,
        formData: never,
        json: never,
        text: never,
    });
    const shim = abortableFetch(async () => stalled());
    for (const read of ['arrayBuffer', 'blob', 'formData', 'json', 'text']) {
        const controller = new AbortController();
        const response = await shim('/x', { signal: controller.signal });
        const body = response[read]();
        controller.abort();
        await assert.rejects(body, { name: 'AbortError' }, read);
        await assert.rejects(
            response[read](),
            { name: 'AbortError' },
            read + ' started after the abort'
        );
    }
    const controller = new AbortController();
    const headers = abortableFetch(never)('/x', { signal: controller.signal });
    controller.abort();
    await assert.rejects(headers, { name: 'AbortError' });
    const plain = abortableFetch(async () => ({ json: async () => 7 }));
    const signal = new AbortController().signal;
    assert.equal(await (await plain('/x', { signal })).json(), 7);
});
