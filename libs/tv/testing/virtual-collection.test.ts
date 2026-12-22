import { test } from 'node:test';
import assert from 'node:assert/strict';
import { h, render } from 'preact';
import { act } from 'preact/test-utils';
import { VirtualCollection } from '@iptvnator/tv/ui';
import { browser } from './dom';

/** Computed styles of the grid box and of a card, per engine generation. */
const engines = {
    // No CSS grid: `legacy-layout.css` spaces a flex row with margins.
    'Chromium 56': () => ({
        box: { paddingLeft: '16px', paddingRight: '16px' },
        card: { marginRight: '32px', marginBottom: '40px' },
    }),
    // Grid, but `rowGap` only from Chromium 66 (Tizen 5.0 is 63).
    'Chromium 57-65': (columns: number) => ({
        box: {
            gridTemplateColumns: '1px '.repeat(columns),
            gridRowGap: '40px',
        },
        card: {},
    }),
    'Chromium 66+': (columns: number) => ({
        box: { gridTemplateColumns: '1px '.repeat(columns), rowGap: '40px' },
        card: {},
    }),
};

/** 1000px of 6 poster or 3 station columns. */
for (const [engine, styles] of Object.entries(engines))
    for (const [layout, width, columns] of [
        ['posters', 140, 6],
        ['stations', 312, 3],
    ] as const)
        test(`${layout} page and window on ${engine}`, async (t) => {
            const dom = browser(t);
            const frames: (() => void)[] = [];
            const added = {
                innerWidth: 1920,
                requestAnimationFrame: (run: () => void) => frames.push(run),
                cancelAnimationFrame: () => undefined,
                getComputedStyle: (element: Element) =>
                    styles(columns)[
                        element.hasAttribute('data-virtual-index')
                            ? 'card'
                            : 'box'
                    ],
            };
            Object.assign(globalThis, added);
            t.after(() => {
                for (const name in added)
                    delete (globalThis as Record<string, unknown>)[name];
            });
            const { Element, HTMLElement } = dom.window;
            const query = Element.prototype.querySelector;
            Element.prototype.querySelector = function (selector: string) {
                if (
                    engine === 'Chromium 56' &&
                    selector.includes(':focus-within')
                )
                    throw new SyntaxError(selector);
                return query.call(this, selector);
            };
            const size = (
                prototype: object,
                name: string,
                value: (element: HTMLElement) => number
            ) =>
                Object.defineProperty(prototype, name, {
                    configurable: true,
                    get() {
                        return value(this);
                    },
                });
            // The grid box: its tracks plus 16px padding on both sides.
            size(HTMLElement.prototype, 'offsetWidth', () => width);
            size(Element.prototype, 'clientWidth', () => 1032);
            size(Element.prototype, 'clientHeight', () => 1000);
            Element.prototype.getBoundingClientRect = function () {
                const scrolled = document.querySelector('main')!.scrollTop;
                return {
                    top: this.tagName === 'MAIN' ? 0 : -scrolled,
                    height: 260,
                } as DOMRect;
            };
            const main = document.createElement('main');
            document.body.append(main);
            let loads = 0;
            await act(() =>
                render(
                    h(VirtualCollection<{ id: string }>, {
                        items: Array.from({ length: 600 }, (_, i) => ({
                            id: `item-${i}`,
                        })),
                        layout,
                        more: true,
                        loadMore: () => loads++,
                        render: (item) => h('button', {}, item.id),
                    }),
                    main
                )
            );
            const frame = () =>
                act(() => frames.splice(0).forEach((run) => run()));
            const firstIndex = () =>
                Number(
                    main.querySelector<HTMLElement>('[data-virtual-index]')!
                        .dataset.virtualIndex
                );
            const scroll = async (top: number) => {
                main.scrollTop = top;
                main.dispatchEvent(new dom.window.Event('scroll'));
                await frame();
                await frame();
            };
            // Rows step by the card's 260px plus its 40px margin.
            await scroll(3000);
            assert.equal(firstIndex(), 8 * columns);
            assert.equal(loads, 0);
            await scroll(1e6);
            assert.ok(loads > 0, 'the end of the list asks for the next page');
            await scroll(0);
            assert.equal(firstIndex(), 0, 'no blank area after returning');
            await act(() => render(null, main));
        });
