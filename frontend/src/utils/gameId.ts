/**
 * Canonical id for persisted games (API routes, prefetch, navigation).
 * MongoDB documents use `_id`; some payloads may expose `id` instead.
 */
export function getGameId(game: unknown): string | number | undefined {
    if (!game || typeof game !== 'object') {
        return undefined;
    }
    const { _id, id } = game as { _id?: string | number | object; id?: string | number | object };
    const raw = _id ?? id;
    if (raw == null) {
        return undefined;
    }
    if (typeof raw === 'object' && typeof raw.toString === 'function') {
        return String(raw);
    }
    return raw as string | number;
}
