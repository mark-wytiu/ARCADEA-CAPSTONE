import { act, renderHook } from '@testing-library/react';
import { useGameForm } from './useGameForm';

test('a cleared rating is submitted as 0', () => {
    const { result } = renderHook(() => useGameForm());
    act(() => result.current.handleRatingChange(null));
    expect(result.current.getFormattedData().rating).toBe(0);
});
