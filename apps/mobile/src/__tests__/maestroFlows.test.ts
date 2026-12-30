/**
 * Replays the Maestro flows in .maestro/ against the real game rules and text from the core, so
 * they're checked on every `npm test` even where Maestro and a simulator aren't available. A renamed
 * label, or a move sequence that no longer leads where a flow expects, fails here.
 *
 * The model mirrors the app: Home, the game screen (board, cards, status, buttons, switches), the
 * How to play sheet that opens on first launch, the computer's moves, and what's kept in storage
 * across launches.
 *
 * Like Maestro, a text selector is a regular expression that must match a whole label, so
 * ".*, empty" taps the first playable empty square but not "Top left, empty, computer's turn".
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseAllDocuments } from 'yaml';
import {
  chooseMove,
  computer,
  DEFAULT_SETTINGS,
  FRIEND,
  HOW_TO_PLAY,
  isComputerTurn,
  matchHeadline,
  matchHint,
  matchReducer,
  matchSquareLabel,
  newMatch,
  playerCardLabel,
  type Match,
  type Random,
  type Settings,
} from '@tictacthree/core';
import { modeLine } from '../screens/GameScreen';

const FLOWS = join(__dirname, '..', '..', '.maestro');
const flowFiles = readdirSync(FLOWS).filter((f) => f.endsWith('.yaml'));

type Selector = string | { text: string; checked?: boolean };
type Command = string | Record<string, unknown>;
interface Repeat {
  while?: { visible?: Selector; notVisible?: Selector };
  times?: number;
  commands: Command[];
}

/** A small seeded random number generator, so a "random" computer is the same every run. */
const seeded = (seed: number): Random => {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
};

class App {
  /** Survives stopApp/launchApp; wiped by clearState. */
  private storage: { seen: boolean; settings: Settings } = { seen: false, settings: { ...DEFAULT_SETTINGS } };
  private screen: 'home' | 'game' = 'home';
  private match: Match = newMatch();
  private sheetOpen = false;
  private settings: Settings = { ...DEFAULT_SETTINGS };
  private running = false;

  /** The computer's dice. The real app rolls its own, so a flow must work whatever it plays. */
  constructor(private readonly random: Random = () => 0) {}

  launch(clearState: boolean) {
    if (clearState) this.storage = { seen: false, settings: { ...DEFAULT_SETTINGS } };
    this.screen = 'home';
    this.match = newMatch();
    this.settings = { ...this.storage.settings };
    this.sheetOpen = !this.storage.seen;
    this.running = true;
  }

  stop() {
    this.running = false;
  }

  /** Starts a match. The computer moves at once here; Maestro waits out its pause on the device. */
  private startGame(match: Match) {
    this.screen = 'game';
    this.match = match;
    this.computerMoves();
  }

  private act(action: Parameters<typeof matchReducer>[1]) {
    this.match = matchReducer(this.match, action);
    this.computerMoves();
  }

  private computerMoves() {
    if (!isComputerTurn(this.match) || this.match.mode.kind !== 'computer') return;
    const square = chooseMove(this.match.game, this.match.mode.level, this.random);
    if (square !== null) this.match = matchReducer(this.match, { type: 'play', index: square });
  }

  /** Everything a user (or Maestro) can find on screen, by visible text or accessibility label, top to bottom. */
  private visible(): Map<string, { checked?: boolean }> {
    if (!this.running) return new Map();
    const items = new Map<string, { checked?: boolean }>();
    const add = (text: string, extra: { checked?: boolean } = {}) => items.set(text, extra);
    const switches = () => {
      add('Sound', { checked: this.settings.sound });
      add('Vibration', { checked: this.settings.vibration });
    };

    if (this.screen === 'home') {
      add('How to play'); // the ? button
      add('Tic Tac Three');
      add('Three pieces each. Your oldest pops off.');
      add('Play the computer');
      add('Play the computer, Easy');
      add('Play the computer, Hard');
      add('Play a friend');
      switches();
    } else {
      const { game } = this.match;
      add('Home');
      add('Tic Tac Three');
      const line = modeLine(this.match.mode);
      if (line) add(line);
      add('How to play');
      add(playerCardLabel(this.match, 'p1'));
      add(playerCardLabel(this.match, 'p2'));
      add(matchHeadline(this.match));
      add(matchHint(this.match));
      game.board.forEach((_, i) => add(matchSquareLabel(this.match, i)));
      if (game.winner) add('Play again');
      else {
        add('New game');
        switches();
      }
    }
    if (this.sheetOpen) {
      [HOW_TO_PLAY.title, ...HOW_TO_PLAY.rules, HOW_TO_PLAY.tipTitle, HOW_TO_PLAY.tip, HOW_TO_PLAY.close, 'Close'].forEach(
        (t) => add(t)
      );
    }
    return items;
  }

  /** The first label on screen the selector matches in full (Maestro's rule), or null. */
  private find(selector: Selector) {
    const { text, checked } = typeof selector === 'string' ? { text: selector, checked: undefined } : selector;
    const pattern = new RegExp(`^(?:${text})$`);
    for (const [label, item] of this.visible()) {
      if (!pattern.test(label)) continue;
      if (checked !== undefined && item.checked !== checked) continue;
      return label;
    }
    return null;
  }

  assertVisible(selector: Selector) {
    if (!this.find(selector)) {
      throw new Error(`assertVisible: ${JSON.stringify(selector)} not on screen. Visible: ${[...this.visible().keys()].join(' | ')}`);
    }
  }

  assertNotVisible(selector: Selector) {
    if (this.find(selector)) throw new Error(`assertNotVisible: ${JSON.stringify(selector)} is on screen`);
  }

  tapOn(selector: Selector) {
    const text = this.find(selector);
    if (!text) throw new Error(`tapOn: ${JSON.stringify(selector)} not on screen. Visible: ${[...this.visible().keys()].join(' | ')}`);

    if (this.sheetOpen) {
      // The sheet is modal: only its own buttons respond.
      if (text === HOW_TO_PLAY.close || text === 'Close') {
        this.sheetOpen = false;
        this.storage.seen = true;
        return;
      }
      throw new Error(`tapOn: "${text}" is behind the open How to play sheet`);
    }

    if (text === 'How to play') {
      this.sheetOpen = true;
      return;
    }
    if (text === 'Sound' || text === 'Vibration') {
      const key = text === 'Sound' ? 'sound' : 'vibration';
      this.settings = { ...this.settings, [key]: !this.settings[key] };
      this.storage.settings = { ...this.settings };
      return;
    }

    if (this.screen === 'home') {
      if (text === 'Play a friend') return this.startGame(newMatch(FRIEND));
      if (text === 'Play the computer, Easy') return this.startGame(newMatch(computer('easy')));
      if (text === 'Play the computer, Hard') return this.startGame(newMatch(computer('hard')));
      throw new Error(`tapOn: "${text}" does nothing on Home in this model`);
    }

    const { game } = this.match;
    const square = game.board.findIndex((_, i) => matchSquareLabel(this.match, i) === text);
    if (square !== -1) {
      // Once a game is won its squares are disabled: a tap does nothing, as on the device.
      if (game.winner) return;
      const before = this.match;
      this.act({ type: 'play', index: square });
      if (this.match === before) throw new Error(`tapOn: "${text}" can't be played (the square is disabled)`);
      return;
    }
    if (text === 'Play again' || text === 'New game') return this.act({ type: 'rematch' });
    if (text === 'Home') {
      this.screen = 'home';
      return;
    }
    throw new Error(`tapOn: "${text}" does nothing in this model`);
  }

  private repeat({ while: condition, times = Infinity, commands }: Repeat) {
    const keepGoing = () =>
      condition?.notVisible !== undefined ? !this.find(condition.notVisible)
      : condition?.visible !== undefined ? this.find(condition.visible) !== null
      : true;
    if (times === Infinity && !condition) throw new Error('repeat needs `times` or `while`');
    for (let i = 0; i < times && keepGoing(); i++) {
      if (i >= 200) throw new Error('repeat ran 200 times without its condition changing');
      commands.forEach((c) => this.run(c));
    }
  }

  run(command: Command) {
    const [name, arg] = typeof command === 'string' ? [command, undefined] : Object.entries(command)[0];
    switch (name) {
      case 'launchApp':
        return this.launch(Boolean((arg as { clearState?: boolean } | undefined)?.clearState));
      case 'stopApp':
        return this.stop();
      case 'tapOn':
        return this.tapOn(arg as Selector);
      case 'assertVisible':
        return this.assertVisible(arg as Selector);
      case 'assertNotVisible':
        return this.assertNotVisible(arg as Selector);
      case 'repeat':
        return this.repeat(arg as Repeat);
      default:
        throw new Error(`Unknown Maestro command "${name}": teach this model about it before using it in a flow`);
    }
  }
}

const load = (file: string) => {
  const [config, commands] = parseAllDocuments(readFileSync(join(FLOWS, file), 'utf8')).map((d) => d.toJS());
  return { config: config as { appId: string }, commands: commands as Command[] };
};

const runFlow = (file: string, random?: Random) => {
  const app = new App(random);
  load(file).commands.forEach((command, i) => {
    try {
      app.run(command);
    } catch (e) {
      throw new Error(`${file}, step ${i + 1} (${JSON.stringify(command)}): ${(e as Error).message}`);
    }
  });
};

describe('Maestro flows', () => {
  it('has flows to check', () => {
    expect(flowFiles.length).toBeGreaterThanOrEqual(5);
  });

  it.each(flowFiles)('%s targets the app build', (file) => {
    expect(load(file).config.appId).toBe('com.greg.activelink.TicTacThree');
  });

  it.each(flowFiles)('%s runs start to finish against the real rules and labels', (file) => {
    runFlow(file);
  });

  // The device's computer rolls its own dice, so the flow must reach a result whatever it plays.
  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])('play-computer.yaml works whatever Easy plays (dice %i)', (seed) => {
    runFlow('play-computer.yaml', seeded(seed));
  });

  it('would catch a flow whose moves no longer lead to the expected result', () => {
    const app = new App();
    app.run({ launchApp: { clearState: true } });
    app.run({ tapOn: 'Got it' });
    app.run({ tapOn: 'Play a friend' });
    app.run({ tapOn: 'Top left, empty' });
    expect(() => app.run({ assertVisible: 'X wins!' })).toThrow(/not on screen/);
    expect(() => app.run({ tapOn: 'Top left, empty' })).toThrow(/not on screen/);
  });

  it('matches whole labels only, as Maestro does', () => {
    const app = new App();
    app.run({ launchApp: { clearState: true } });
    app.run({ tapOn: 'Got it' });
    app.run({ tapOn: 'Play the computer, Easy' });
    expect(() => app.run({ assertVisible: 'Top left, empty' })).not.toThrow();
    expect(() => app.run({ assertVisible: 'Top' })).toThrow(/not on screen/);
  });
});
