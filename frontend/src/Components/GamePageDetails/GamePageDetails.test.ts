import { formatPrice } from './GamePageDetails';

test('formatPrice handles form numbers, Steam strings and blanks', () => {
    expect(formatPrice(0)).toBe('Free');
    expect(formatPrice(19.5)).toBe('$19.50');
    expect(formatPrice('$19.99')).toBe('$19.99');
    expect(formatPrice(NaN)).toBeNull();
    expect(formatPrice(null)).toBeNull();
    expect(formatPrice('')).toBeNull();
});

test('formatPrice formats bare number strings from seed data', () => {
    expect(formatPrice('4.99')).toBe('$4.99');
    expect(formatPrice('20')).toBe('$20.00');
    expect(formatPrice('0')).toBe('Free');
    expect(formatPrice('0.00')).toBe('Free');
    expect(formatPrice('Free to Play')).toBe('Free to Play');
    expect(formatPrice('19.99 USD')).toBe('19.99 USD');
});
