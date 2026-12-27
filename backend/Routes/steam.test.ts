import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, afterEach, mock, test } from "node:test";
import express from "express";
import steamRoutes from "./steam.ts";

const server = express().use("/steam", steamRoutes).listen(0);
const base = `http://localhost:${(server.address() as AddressInfo).port}/steam`;
const realFetch = globalThis.fetch;
const SUMMARIES = "/ISteamUser/GetPlayerSummaries/v2/?steamids=1";

const stubSteam = (reply: () => Response) => {
	const calls: URL[] = [];
	mock.method(globalThis, "fetch", async (url: URL) => {
		calls.push(url);
		return reply();
	});
	return calls;
};

afterEach(() => {
	mock.restoreAll();
	delete process.env.STEAM_API_KEY;
});
after(() => server.close());

test("adds the server's key and passes the answer through", async () => {
	process.env.STEAM_API_KEY = "secret";
	const calls = stubSteam(() => Response.json({ response: { players: [] } }));
	const res = await realFetch(`${base}${SUMMARIES}&key=mine`);
	assert.deepEqual(await res.json(), { response: { players: [] } });
	assert.equal(calls[0].href, "https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?steamids=1&key=secret");
});

test("answers 503 without a key and never calls Steam", async () => {
	const calls = stubSteam(() => Response.json({}));
	assert.equal((await realFetch(base + SUMMARIES)).status, 503);
	assert.equal(calls.length, 0);
});

test("answers 502 without leaking the key when Steam fails", async () => {
	process.env.STEAM_API_KEY = "secret";
	mock.method(console, "error", () => {});
	stubSteam(() => new Response("no", { status: 403 }));
	const res = await realFetch(base + SUMMARIES);
	assert.equal(res.status, 502);
	assert.doesNotMatch(await res.text(), /secret/);
});

test("does not proxy any other Steam path", async () => {
	process.env.STEAM_API_KEY = "secret";
	const calls = stubSteam(() => Response.json({}));
	assert.equal((await realFetch(`${base}/ISteamUser/GetFriendList/v1/`)).status, 404);
	assert.equal(calls.length, 0);
});
