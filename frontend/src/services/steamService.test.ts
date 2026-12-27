import { convertSteamGameToAppFormat } from './steamService';

// Pure conversion only; skip loading axios (its ESM build doesn't run under CRA's Jest).
vi.mock('./api', () => ({}));

const ratingFor = (minutes: number) =>
    convertSteamGameToAppFormat({ appid: 1, name: 'Game', img_icon_url: '', playtime_forever: minutes }).rating;

test('Steam rating grows with playtime and stays within 1-5', () => {
    // 0 min, ~4h, 10h, ~21h, 40h, 1000h
    expect([0, 239, 600, 1250, 2400, 60000].map(ratingFor)).toEqual([1, 1, 1, 2, 4, 5]);
});

test('a Steam game without an icon has no image url', () => {
    expect(convertSteamGameToAppFormat({ appid: 1, name: 'Game', img_icon_url: '' }).image).toBe('');
});

test('Steam rating defaults to 3 when playtime is unknown', () => {
    expect(convertSteamGameToAppFormat({ appid: 1, name: 'Game', img_icon_url: '' }).rating).toBe(3);
});
