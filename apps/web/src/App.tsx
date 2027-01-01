import { useState } from 'react';
import { computer, FRIEND, type Mode } from '@tictacthree/core';
import { Home } from './components/Home';
import TicTacThree from './components/TicTacThree';

type Page = { name: 'home'; returning: boolean } | { name: 'game'; mode: Mode; match: number };

/**
 * Home, or a game. A single page on GitHub Pages, so this is plain state, not routes. Each game
 * from Home is a new match (its tally starts at 0), and going Home ends it.
 */
function App() {
  const [page, setPage] = useState<Page>({ name: 'home', returning: false });
  const [matches, setMatches] = useState(0);

  const start = (mode: Mode) => {
    setMatches((n) => n + 1);
    setPage({ name: 'game', mode, match: matches + 1 });
  };

  return (
    <div className="App">
      {page.name === 'home' ? (
        <Home
          focusTitle={page.returning}
          onPlayComputer={(level) => start(computer(level))}
          onPlayFriend={() => start(FRIEND)}
        />
      ) : (
        <TicTacThree key={page.match} mode={page.mode} onHome={() => setPage({ name: 'home', returning: true })} />
      )}
    </div>
  );
}

export default App;
