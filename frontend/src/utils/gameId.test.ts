import { getGameId } from './gameId';

test('getGameId accepts number, string and Mongo-style ids', () => {
    expect(getGameId({ id: 1 })).toBe(1);
    expect(getGameId({ id: '5qp1flzlv5vbgty' })).toBe('5qp1flzlv5vbgty');
    expect(getGameId({ _id: 'abc', id: 1 })).toBe('abc');
    expect(getGameId({ title: 'x' })).toBeUndefined();
    expect(getGameId(null)).toBeUndefined();
});
