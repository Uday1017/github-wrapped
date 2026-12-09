# GitHub Wrapped — A year written in code

Type a GitHub username and get a 13-screen, swipeable year-in-review, plus tools to compare developers, build leaderboards and explore repositories.

## What's inside

**The Wrapped (13 screens):** opener → developer identity → year in numbers → contribution heatmap → coding rhythm (hour-of-day clock) → coding DNA (languages) → coding timeline (every year since your first repo) → best projects → fun facts → 16 achievement badges → coding personality → roast and redemption → downloadable share card.

**Pages:**

| Page | URL | What it does |
| --- | --- | --- |
| Home | `/` | Username + year input, recent searches |
| Wrapped | `/u/username` (`?year=2025` for other years) | The 13-screen story |
| Demo | `/demo` | Full Wrapped with a fictional profile |
| Compare | `/compare?a=user1&b=user2` | Head-to-head on 9 metrics with a winner |
| Leaderboard | `/leaderboard?users=a,b,c&by=stars` | Rank up to 8 developers by 6 metrics |
| Repo explorer | `/explore/username` | Search, filter, sort all public repos, with a language map |
| How it works | `/about` | Data sources, privacy, FAQ |

Compare and leaderboard links save their usernames in the address, so people can share them.

100% free: frontend only, no backend, no database, no API keys, no paid services.

## Run it on your computer

You need **Node.js 18 or newer** (download free from https://nodejs.org, pick the LTS version).

```bash
cd github-wrapped
npm install        # first time only, takes about a minute
npm run dev        # starts the site
```

Open the link it prints (usually http://localhost:5173). Try **/demo** for the demo profile.

Other commands:

```bash
npm run build      # makes the production site in the dist/ folder
npm run preview    # serves dist/ locally to check the production build
```

## Deploy free on Cloudflare Pages

**Option A: through GitHub (recommended, auto-deploys on every push)**

1. Create a new GitHub repository and push this folder to it.
2. Go to https://dash.cloudflare.com → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Pick your repository and use these settings:
   - Framework preset: **Vite** (or "None")
   - Build command: `npm run build`
   - Build output directory: `dist`
4. Click **Save and Deploy**. You get a free `your-project.pages.dev` URL.

**Option B: direct upload (no GitHub needed)**

1. Run `npm run build`.
2. In Cloudflare: **Workers & Pages** → **Create** → **Pages** → **Upload assets**, and drag in the `dist` folder.

Or from the terminal: `npx wrangler pages deploy dist` (log in when asked).

Links like `/u/torvalds` and `/demo` work on Cloudflare Pages automatically, because a site with no `404.html` is served as a single-page app.

## Where the data comes from

| Data | Source | Notes |
| --- | --- | --- |
| Profile, repos, stars, forks, languages | GitHub REST API | Public data, no login |
| Pull requests and issues for the year | GitHub Search API | Public only |
| Night-owl hours | GitHub public events | Last ~90 days of public activity |
| Contribution calendar, streaks, yearly total | [github-contributions-api](https://github.com/grubersjoe/github-contributions-api) (free, open source) | GitHub's REST API doesn't expose the calendar without a token |

If a source doesn't respond, that metric shows an "unavailable" state. No numbers are ever made up.

**Rate limit:** GitHub allows 60 unauthenticated requests per hour per network. One Wrapped uses about 5–7 requests (Compare and Leaderboard use only 2 per person, and the contribution calendar doesn't count toward GitHub's limit), so roughly 8–10 new profiles per hour per visitor. Results are cached in the browser for 1 hour, so revisiting a profile costs nothing. The rate limit is per visitor's network, not per site, so it doesn't add up across your users.

## Project structure

```
public/data/          personalities.json, roast-templates.json, demo-profile.json
src/services/         githubApi.js: all API calls, caching, LocalStorage
src/utils/            calculateStats.js, generatePersonality.js, generateRoast.js, achievements.js
src/hooks/            useGithubProfile.js: loads + processes everything
src/sections/         the 13 Wrapped screens
src/components/       PixelYear, Heatmap, ShareCard, ProgressBar, etc.
src/pages/            Landing, Wrapped, Compare, Leaderboard, Explorer, About, NotFound
```

## Customise

- **Personalities and taglines:** edit `public/data/personalities.json`.
- **Roasts and compliments:** edit `public/data/roast-templates.json`. The rules that decide when each line appears are in `src/utils/generateRoast.js`.
- **Personality thresholds:** `src/utils/generatePersonality.js`.
- **Achievement badges and fun facts:** `src/utils/achievements.js`.
- **Colours:** `tailwind.config.js` and the card themes in `src/components/ShareCard.jsx`.

## Controls

- Next/previous: buttons, ← → arrow keys, space, or swipe on mobile
- Jump to any chapter: tap the progress bar
- Esc: back to the start
- Change year: the year menu at the top of the Wrapped
