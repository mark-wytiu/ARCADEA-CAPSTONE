import { formatPrice } from './GamePageDetails';

test('formatPrice handles form numbers, Steam strings and blanks', () => {
    expect(formatPrice(0)).toBe('Free');
    expect(formatPrice(19.5)).toBe('$19.50');
    expect(formatPrice('$19.99')).toBe('$19.99');
    expect(formatPrice(NaN)).toBeNull();
    expect(formatPrice(null)).toBeNull();
    expect(formatPrice('')).toBeNull();
});
