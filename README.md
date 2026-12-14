# Hollowmere game server

One Node.js server that hosts the game page AND relays multiplayer. Anyone with your link can play. No accounts.

## Test on your own PC
1. Install Node.js 18+ from nodejs.org
2. In this folder run: `npm install` then `npm start`
3. Open http://localhost:3000 in two browser tabs, Create party in one, type the code in the other.

## Put it online (free) with Render
1. Create a free GitHub account and a new repository. Upload everything in this folder (server.js, package.json, public/).
2. On render.com: New > Web Service > connect that repository.
3. Build command: `npm install`   Start command: `npm start`   Plan: Free
4. When it finishes you get a link like https://hollowmere.onrender.com. Open it, press Create party, press Copy invite link, send it to friends.

Free Render services sleep after ~15 minutes with no visitors, so the first visit can take up to a minute to wake up. Fly.io, Railway or any VPS also work: run `npm start` and expose the PORT.
