# Tic Tac Three

A strategic variation of tic-tac-toe where each player can only have 3 pieces on the board: placing a 4th makes your oldest piece disappear.

## 🚀 Quick Start

```bash
git clone https://github.com/grevory/TicTacThree.git
cd TicTacThree
npm install

npm start          # web app dev server
npm test           # tests in every workspace
npm run typecheck  # type-check every workspace
npm run build      # production build of the web app (apps/web/dist)
```

Pushing to `main` deploys the web app to GitHub Pages (`.github/workflows/deploy.yml`).

## 📁 Project Structure

An npm-workspaces monorepo, so the web app and the upcoming Expo app share one game core.

```
TicTacThree/
├── packages/
│   └── core/          @tictacthree/core: pure TypeScript shared by every app
│       └── src/       rules, screen-reader text, match tally, game events,
│                      design tokens, piece artwork, useMatch hook
├── apps/
│   └── web/           @tictacthree/web: Vite + React + Tailwind
│       ├── index.html
│       └── src/
└── package.json       workspaces and root scripts
```

## 🎮 Game Rules

1. Players alternate placing X and O pieces
2. Each player can only have 3 pieces on the board at once
3. When a player places their 4th piece, their oldest piece disappears
4. Once you have 3 pieces, your oldest one cracks: it's the next to go
5. Win by getting 3 in a row (horizontal, vertical, or diagonal)

## 🛠 Technologies Used

-   React 19, TypeScript
-   Vite and Vitest
-   Tailwind CSS
-   npm workspaces
-   GitHub Pages deployment
