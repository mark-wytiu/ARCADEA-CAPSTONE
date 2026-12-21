import { resolveGameImageUrl, getGameImageUrlCandidates } from './imageSources';

describe('resolveGameImageUrl', () => {
    it('serves relative paths from the frontend public folder, not the API', () => {
        expect(resolveGameImageUrl('./Game-Images/zelda.png')).toBe('/Game-Images/zelda.png');
    });

    it('leaves absolute urls alone', () => {
        expect(resolveGameImageUrl('https://cdn.example.com/a.jpg')).toBe('https://cdn.example.com/a.jpg');
    });

    it('returns empty string for missing values', () => {
        expect(resolveGameImageUrl('')).toBe('');
        expect(resolveGameImageUrl(undefined)).toBe('');
    });
});

describe('getGameImageUrlCandidates', () => {
    afterEach(() => vi.unstubAllEnvs());

    it('tries the CDN url from REACT_APP_IMAGE_CDN_TEMPLATE first', () => {
        vi.stubEnv('REACT_APP_IMAGE_CDN_TEMPLATE', 'https://cdn.test/?url={encodedUrl}&w={width}');
        expect(getGameImageUrlCandidates('https://img.example.com/a.jpg', null, { cdnWidth: 200 })[0]).toBe(
            'https://cdn.test/?url=https%3A%2F%2Fimg.example.com%2Fa.jpg&w=200'
        );
    });
});
