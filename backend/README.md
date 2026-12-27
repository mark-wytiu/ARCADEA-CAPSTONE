# Arcadea API

The Express backend for [Arcadea](../README.md). It serves the game library and passes Steam requests along without exposing the API key.

```bash
npm install
npm run dev
```

It runs at http://localhost:5050 and restarts when you change the code. Settings are in [`.env.example`](.env.example).

## Endpoints

| Method | Path | What it does |
| --- | --- | --- |
| `GET` | `/games` | Lists every game, without price or publisher |
| `GET` | `/games/:id` | Returns one game with all its details. An unknown id returns an empty `200` |
| `POST` | `/games` | Adds a game and returns it with its new `id` |
| `GET` | `/steam/ISteamUser/ResolveVanityURL/v1/` | Turns a custom URL name into a Steam ID |
| `GET` | `/steam/ISteamUser/GetPlayerSummaries/v2/` | Gets a Steam profile |
| `GET` | `/steam/IPlayerService/GetOwnedGames/v1/` | Gets a player's games |
| `GET` | `/health` | Says whether the server is up |

The Steam routes need `STEAM_API_KEY` and return `503` without it. No other Steam paths are allowed.

### Adding a game

```bash
curl -X POST http://localhost:5050/games \
  -H "Content-Type: application/json" \
  -d '{"title": "Hades", "genre": "Action", "platform": "PC", "releaseDate": "2020-09-17", "price": 24.99}'
```

You can also send `developer`, `publisher`, `description`, `image` and `rating`. Fields aren't validated yet.

Games are saved in `Data/Allgames.json`.
