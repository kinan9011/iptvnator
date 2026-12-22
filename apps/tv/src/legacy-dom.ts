/**
 * DOM behaviour newer than Chromium 56 (Tizen 4.0). Each part is
 * feature-tested and leaves newer engines untouched. Patching here covers every
 * caller, including shared code and later ones.
 */
type Page = Window & typeof globalThis;

/** Distance to scroll one axis so that `start..end` lands in `from..to`. */
function scrollOffset(
    mode: ScrollLogicalPosition,
    start: number,
    end: number,
    from: number,
    to: number
) {
    if (mode === 'start') return start - from;
    if (mode === 'end') return end - to;
    if (mode === 'center') return (start + end - from - to) / 2;
    // nearest: nothing to do when fully visible or covering the whole box.
    if ((start >= from && end <= to) || (start < from && end > to)) return 0;
    const fits = end - start < to - from;
    return start < from === fits ? start - from : end - to;
}

/** `scrollIntoView(options)` needs 61; 56 reads any object as `true`. */
function installScrollIntoView(page: Page) {
    const { document } = page;
    if ('scrollBehavior' in document.documentElement.style) return;
    const prototype = page.Element.prototype;
    const native = prototype.scrollIntoView;
    prototype.scrollIntoView = function (
        this: Element,
        options?: boolean | ScrollIntoViewOptions
    ) {
        if (typeof options !== 'object') return native.call(this, options);
        const block = options.block || 'start';
        const inline = options.inline || 'nearest';
        // Like the engine, outer boxes aim only at what inner ones show.
        const inner: Element[] = [];
        const visible = () => {
            let { top, bottom, left, right } = this.getBoundingClientRect();
            for (const box of inner) {
                const rect = box.getBoundingClientRect();
                const y = rect.top + box.clientTop;
                const x = rect.left + box.clientLeft;
                top = Math.max(top, y);
                bottom = Math.min(bottom, y + box.clientHeight);
                left = Math.max(left, x);
                right = Math.min(right, x + box.clientWidth);
            }
            return { top, bottom, left, right };
        };
        const scroll = (box: Element, top: number, left: number) => {
            const rect = visible();
            const y = scrollOffset(
                block,
                rect.top,
                rect.bottom,
                top,
                top + box.clientHeight
            );
            const x = scrollOffset(
                inline,
                rect.left,
                rect.right,
                left,
                left + box.clientWidth
            );
            if (y) box.scrollTop += y;
            if (x) box.scrollLeft += x;
        };
        const root = document.scrollingElement || document.documentElement;
        // A fixed layer does not move when its ancestors scroll.
        const fixed = (element: Element) =>
            page.getComputedStyle(element).position === 'fixed';
        if (fixed(this)) return;
        for (
            let box = this.parentElement;
            box && box !== document.body && box !== root;
            box = box.parentElement
        ) {
            const style = page.getComputedStyle(box);
            const scrolls =
                (box.scrollHeight > box.clientHeight &&
                    style.overflowY !== 'visible') ||
                (box.scrollWidth > box.clientWidth &&
                    style.overflowX !== 'visible');
            if (scrolls) {
                const rect = box.getBoundingClientRect();
                scroll(
                    box,
                    rect.top + box.clientTop,
                    rect.left + box.clientLeft
                );
                inner.push(box);
            }
            if (fixed(box)) return;
        }
        scroll(root, 0, 0);
    };
}

/** `focus({ preventScroll })` needs 64: restore the positions afterwards. */
function installPreventScroll(page: Page) {
    const { document } = page;
    let supported = false;
    document.createElement('div').focus({
        get preventScroll() {
            supported = true;
            return false;
        },
    });
    if (supported) return;
    const prototype = page.HTMLElement.prototype;
    const native = prototype.focus;
    prototype.focus = function (this: HTMLElement, options?: FocusOptions) {
        if (!options || !options.preventScroll) return native.call(this);
        const saved: [Element, number, number][] = [];
        for (let box = this.parentElement; box; box = box.parentElement)
            saved.push([box, box.scrollTop, box.scrollLeft]);
        native.call(this);
        for (const [box, top, left] of saved) {
            if (box.scrollTop !== top) box.scrollTop = top;
            if (box.scrollLeft !== left) box.scrollLeft = left;
        }
    };
}

/**
 * `:focus-within` needs 60. The build duplicates each such CSS rule for the
 * `data-tv-focus-within` attribute (`focus-within-css.ts`); set it here. An
 * attribute, because a re-render rewrites `class`.
 */
function installFocusWithin(page: Page) {
    const { document } = page;
    try {
        document.querySelector(':focus-within');
        return;
    } catch {
        // Unsupported selector: keep the attribute up to date instead.
    }
    let marked: Element[] = [];
    const mark = (target: EventTarget | null) => {
        for (const element of marked)
            element.removeAttribute('data-tv-focus-within');
        marked = [];
        for (
            let element = target as Element | null;
            element;
            element = element.parentElement
        ) {
            element.setAttribute('data-tv-focus-within', '');
            marked.push(element);
        }
    };
    document.addEventListener('focusin', (event) => mark(event.target), true);
    document.addEventListener('focusout', () => mark(null), true);
}

export function installLegacyDom(page: Page) {
    installScrollIntoView(page);
    installPreventScroll(page);
    installFocusWithin(page);
}
