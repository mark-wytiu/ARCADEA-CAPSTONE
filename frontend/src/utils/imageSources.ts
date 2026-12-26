/**
 * Game image URLs from the API may be relative (e.g. ./Game-Images/foo.png, served from public/), absolute
 * https (Steam), or missing. Optional CDN resizing via REACT_APP_IMAGE_CDN_TEMPLATE:
 *   https://images.weserv.nl/?url={encodedUrl}&w={width}&output=webp&n=-1
 * ({encodedUrl} = encodeURIComponent(source), {width} = target width in px)
 *
 * Opt-in modern format probes (.webp/.avif siblings): REACT_APP_IMAGE_MODERN_FORMATS=true
 */

const MODERN_FORMAT_REWRITES = ['avif', 'webp'];
const RASTER_EXTENSION_REGEX = /^(.*)\.(jpe?g|png)(\?.*)?$/i;

const toModernFormat = (url: string, extension: string): string | null => {
    const match = url.match(RASTER_EXTENSION_REGEX);
    if (!match) {
        return null;
    }

    const [, basePath, , query = ''] = match;
    return `${basePath}.${extension}${query}`;
};

const isLoopbackUrl = (url: string) => /localhost|127\.0\.0\.1|\[::1\]/i.test(url);

export const resolveGameImageUrl = (raw: unknown): string => {
    const normalized = typeof raw === 'string' ? raw.trim() : '';
    if (!normalized) {
        return '';
    }
    if (/^https?:\/\//i.test(normalized)) {
        return normalized;
    }
    const path = normalized.replace(/^\.\//, '');
    // Bundled covers live in this app's public/ folder; the API doesn't serve them.
    return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;
};

const buildCdnSizedUrl = (absoluteUrl: string, width: number): string | null => {
    const template = import.meta.env.REACT_APP_IMAGE_CDN_TEMPLATE;
    if (!template || !absoluteUrl || !width) {
        return null;
    }
    if (!/^https:\/\//i.test(absoluteUrl) || isLoopbackUrl(absoluteUrl)) {
        return null;
    }
    return template
        .replace(/\{encodedUrl\}/g, encodeURIComponent(absoluteUrl))
        .replace(/\{width\}/g, String(width));
};

const modernFormatAlternates = (url: string): string[] => {
    if (import.meta.env.REACT_APP_IMAGE_MODERN_FORMATS !== 'true' || !url) {
        return [];
    }
    return MODERN_FORMAT_REWRITES.map((format) => toModernFormat(url, format)).filter((u): u is string => u !== null);
};

/**
 * Ordered list of URLs to try (CDN-optimized first when configured, then direct / fallbacks).
 * @param [rawSource] - value from API
 * @param [bundledFallbackUrl] - webpack-resolved static import URL
 */
export const getGameImageUrlCandidates = (
    rawSource: unknown,
    bundledFallbackUrl?: string | null,
    { cdnWidth = 320 }: { cdnWidth?: number } = {},
): string[] => {
    const resolved = resolveGameImageUrl(rawSource);
    const fallback = typeof bundledFallbackUrl === 'string' ? bundledFallbackUrl.trim() : '';
    const direct = resolved || fallback;
    if (!direct) {
        return [];
    }

    const ordered: string[] = [];
    const seen = new Set<string>();
    const add = (u: string | null) => {
        if (!u || seen.has(u)) {
            return;
        }
        seen.add(u);
        ordered.push(u);
    };

    const cdnUrl = resolved ? buildCdnSizedUrl(resolved, cdnWidth) : null;
    add(cdnUrl);

    for (const alt of modernFormatAlternates(resolved || direct)) {
        add(alt);
    }

    add(resolved || null);
    add(fallback);

    return ordered;
};
