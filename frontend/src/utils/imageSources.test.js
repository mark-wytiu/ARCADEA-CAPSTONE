import { resolveGameImageUrl } from './imageSources';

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
