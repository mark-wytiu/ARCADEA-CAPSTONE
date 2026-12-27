# 🕹️ Arcadea

**Your whole game library in one place, whichever platform you bought it on.**

Games end up scattered across Steam, PlayStation, Switch and a shelf of old discs. Arcadea puts them in one searchable library, so you can see what you own and pick what to play tonight.

![The Arcadea library, showing game covers with search, genre, platform and sort controls](docs/images/library.jpg)

## What you can do

- **Find a game fast.** Search by title, developer or description, and filter by genre or platform.
- **Sort your way.** Order by title, release date, rating or developer, in either direction.
- **Share a view.** Filters, sorting and page number live in the URL, so any view can be bookmarked or sent to a friend.
- **Import from Steam.** Enter your Steam ID or custom URL name and choose which games to bring in. Ratings are estimated from your playtime.
- **Add anything else by hand.** Console games, retro games, whatever Steam doesn't know about.
- **Use it on your phone.** The layout adapts to small screens.

| Game details | Steam import | On a phone |
| :---: | :---: | :---: |
| <img src="docs/images/game.jpg" alt="Game page for Breath of the Wild with cover, platforms, price and description" width="380"> | <img src="docs/images/steam-import.jpg" alt="Steam import dialog with five games selected" width="320"> | <img src="docs/images/phone.jpg" alt="Arcadea library on a phone" width="140"> |

## Run it locally

You need [Node.js](https://nodejs.org) 22.18 or newer.

```bash
git clone https://github.com/mark-wytiu/ARCADEA-CAPSTONE.git
cd ARCADEA-CAPSTONE
npm run install:all
npm run dev
```

Open http://localhost:3001. The library comes with 42 games, so there's something to browse right away.

### Import your Steam library

To see how it works without a key, click **Steam** and enter `demo` as the Steam ID.

For your own games:

1. Get a free key from [Steam](https://steamcommunity.com/dev/apikey).
2. Run `cp backend/.env.example backend/.env`, then set `STEAM_API_KEY` in the new file.
3. Set your Steam profile and game details to public.
4. Restart the app and enter your Steam ID.

The key stays on the server and is never sent to the browser.

## Built with

| | |
| --- | --- |
| **Frontend** | React 18, TypeScript, Material UI, Sass, Vite |
| **Backend** | Node.js, Express, TypeScript |
| **Storage** | A JSON file, so there's no database to set up |
| **Tests** | Vitest, Testing Library and Node's test runner |

```
frontend/src/
  pages/        One folder per page, with its own components and hooks
  components/   UI shared across the app
  services/     API and Steam calls
  styles/       Theme and global styles
  utils/        Small helpers
backend/
  src/          Server and its game and Steam routes
  data/         The saved library
```

The API is described in the [backend README](backend/README.md).

## Development

Run these inside `frontend/` or `backend/`:

| Command | What it does |
| --- | --- |
| `npm test` | Runs the tests |
| `npm run typecheck` | Checks the types |
| `npm run build` | Builds for production (frontend only) |

Optional frontend settings are listed in [`frontend/.env.example`](frontend/.env.example).

### Deployment

- **Frontend:** on Vercel, set the Root Directory to `frontend/` and `REACT_APP_API_BASE_URL` to your backend's address.
- **Backend:** use any Node 22.18+ host with `npm start`. Set `FRONTEND_URL` to your site's address, plus `STEAM_API_KEY` for Steam imports. Games are saved to `backend/data/games.json`, so the host needs permanent disk storage there or new games will be lost on a restart.

## Ideas for later

- Personal notes on each game
- A "what should I play?" picker based on mood and free time
- Achievements and playtime stats
- User accounts

## Author

Made by [Mark Wytiu](https://github.com/mark-wytiu) as a capstone project.
