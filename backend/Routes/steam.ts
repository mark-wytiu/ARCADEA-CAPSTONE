import express from "express";

const router = express.Router();

// The key is added to these requests, so only the three calls the frontend makes are allowed.
const ALLOWED_PATHS = [
	"/ISteamUser/ResolveVanityURL/v1/",
	"/ISteamUser/GetPlayerSummaries/v2/",
	"/IPlayerService/GetOwnedGames/v1/",
];

router.get(ALLOWED_PATHS, async (req, res) => {
	const key = process.env.STEAM_API_KEY;
	if (!key) {
		res.status(503).json({ error: "STEAM_API_KEY is not set in the backend's .env" });
		return;
	}

	const url = new URL(req.path, "https://api.steampowered.com");
	url.search = new URL(req.url, url).search;
	url.searchParams.set("key", key);

	try {
		const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
		if (!response.ok) throw new Error(`Steam answered ${response.status}`);
		res.json(await response.json());
	} catch (error) {
		// Never log or return the URL: it contains the key.
		console.error("Steam request failed:", error instanceof Error ? error.message : error);
		res.status(502).json({ error: "Steam request failed" });
	}
});

export default router;
