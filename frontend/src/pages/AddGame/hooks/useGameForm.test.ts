import { act, renderHook } from '@testing-library/react';
import { useGameForm } from './useGameForm';

test('a cleared rating is submitted as 0', () => {
    const { result } = renderHook(() => useGameForm());
    act(() => result.current.handleRatingChange(null));
    expect(result.current.getFormattedData().rating).toBe(0);
});

test.each([
    ['', false], ['0', false], ['59.99', false], ['.5', false],
    ['12abc', true], ['-5', true], ['free', true],
])('price %j is rejected: %s', (price, rejected) => {
    const { result } = renderHook(() => useGameForm());
    act(() => result.current.handleChange({ target: { name: 'price', value: price } }));
    act(() => { result.current.validateForm(); });
    expect(Boolean(result.current.formErrors.price)).toBe(rejected);
});
