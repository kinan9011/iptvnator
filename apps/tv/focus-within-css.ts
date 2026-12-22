/**
 * Chromium 56 drops a whole CSS rule whose selector list holds
 * `:focus-within`. Follow each such rule with a twin that matches the attribute
 * set by `src/legacy-dom.ts`; newer engines never get that attribute.
 */
interface Rule {
    selector: string;
    cloneAfter(props: { selector: string }): unknown;
}

export const focusWithinFallback = {
    postcssPlugin: 'tv-focus-within',
    Once(root: { walkRules(visit: (rule: Rule) => void): void }) {
        root.walkRules((rule) => {
            if (rule.selector.indexOf(':focus-within') >= 0)
                rule.cloneAfter({
                    selector: rule.selector
                        .split(':focus-within')
                        .join('[data-tv-focus-within]'),
                });
        });
    },
};
