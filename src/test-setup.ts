/**
 * Global test setup executed before each spec.
 * Polyfills jsdom-missing browser APIs that third-party libraries (e.g. SweetAlert2)
 * use defensively, so leaked timers from tests do not blow up unrelated tests.
 */

if (typeof window !== 'undefined') {
    if (typeof window.matchMedia !== 'function') {
        Object.defineProperty(window, 'matchMedia', {
            writable: true,
            configurable: true,
            value: (query: string): MediaQueryList => ({
                matches: false,
                media: query,
                onchange: null,
                addListener: () => undefined,
                removeListener: () => undefined,
                addEventListener: () => undefined,
                removeEventListener: () => undefined,
                dispatchEvent: () => false,
            }),
        });
    }

    if (typeof window.scrollTo !== 'function') {
        Object.defineProperty(window, 'scrollTo', {
            writable: true,
            configurable: true,
            value: () => undefined,
        });
    }
}
