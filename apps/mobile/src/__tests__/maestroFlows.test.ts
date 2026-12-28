/**
 * Replays the Maestro flows in .maestro/ against the real game rules and text from the core, so
 * they're checked on every `npm test` even where Maestro and a simulator aren't available. A renamed
 * label, or a move sequence that no longer leads where a flow expects, fails here.
 *
 * The model mirrors the app: the game screen (board, cards, status, buttons, switches), the How to
 * play sheet that opens on first launch, and what's kept in storage across launches.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseAllDocuments } from 'yaml';
import {
  DEFAULT_SETTINGS,
  headline,
  hint,
  HOW_TO_PLAY,
  matchReducer,
  newMatch,
  playerCardLabel,
  squareLabel,
  type Match,
  type Settings,
} from '@tictacthree/core';

const FLOWS = join(__dirname, '..', '..', '.maestro');
const flowFiles = readdirSync(FLOWS).filter((f) => f.endsWith('.yaml'));

type Selector = string | { text: string; checked?: boolean };
type Command = string | Record<string, unknown>;

class App {
  /** Survives stopApp/launchApp; wiped by clearState. */
  private storage: { seen: boolean; settings: Settings } = { seen: false, settings: { ...DEFAULT_SETTINGS } };
  private match: Match = newMatch();
  private sheetOpen = false;
  private settings: Settings = { ...DEFAULT_SETTINGS };
  private running = false;

  launch(clearState: boolean) {
    if (clearState) this.storage = { seen: false, settings: { ...DEFAULT_SETTINGS } };
    this.match = newMatch();
    this.settings = { ...this.storage.settings };
    this.sheetOpen = !this.storage.seen;
    this.running = true;
  }

  stop() {
    this.running = false;
  }

  /** Everything a user (or Maestro) can find on screen, by visible text or accessibility label. */
  private visible(): Map<string, { checked?: boolean }> {
    if (!this.running) return new Map();
    const { game } = this.match;
    const won = game.winner !== null;
    const items = new Map<string, { checked?: boolean }>();
    const add = (text: string, extra: { checked?: boolean } = {}) => items.set(text, extra);

    add('Tic Tac Three');
    add('How to play'); // the ? button
    add(playerCardLabel(this.match, 'p1'));
    add(playerCardLabel(this.match, 'p2'));
    add(headline(game));
    add(hint(game));
    game.board.forEach((_, i) => add(squareLabel(game, i)));
    if (won) add('Play again');
    else {
      add('New game');
      add('Sound', { checked: this.settings.sound });
      add('Vibration', { checked: this.settings.vibration });
    }
    if (this.sheetOpen) {
      [HOW_TO_PLAY.title, ...HOW_TO_PLAY.rules, HOW_TO_PLAY.tipTitle, HOW_TO_PLAY.tip, HOW_TO_PLAY.close, 'Close'].forEach(
        (t) => add(t)
      );
    }
    return items;
  }

  private find(selector: Selector) {
    const { text, checked } = typeof selector === 'string' ? { text: selector, checked: undefined } : selector;
    const item = this.visible().get(text);
    if (!item) return null;
    if (checked !== undefined && item.checked !== checked) return null;
    return text;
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

    const { game } = this.match;
    const square = game.board.findIndex((_, i) => squareLabel(game, i) === text);
    if (square !== -1) {
      const next = matchReducer(this.match, { type: 'play', index: square });
      if (next === this.match) throw new Error(`tapOn: "${text}" can't be played (the square is disabled)`);
      this.match = next;
      return;
    }
    if (text === 'How to play') this.sheetOpen = true;
    else if (text === 'Play again' || text === 'New game') this.match = matchReducer(this.match, { type: 'rematch' });
    else if (text === 'Sound' || text === 'Vibration') {
      const key = text === 'Sound' ? 'sound' : 'vibration';
      this.settings = { ...this.settings, [key]: !this.settings[key] };
      this.storage.settings = { ...this.settings };
    } else throw new Error(`tapOn: "${text}" does nothing in this model`);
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
      default:
        throw new Error(`Unknown Maestro command "${name}": teach this model about it before using it in a flow`);
    }
  }
}

const load = (file: string) => {
  const [config, commands] = parseAllDocuments(readFileSync(join(FLOWS, file), 'utf8')).map((d) => d.toJS());
  return { config: config as { appId: string }, commands: commands as Command[] };
};

describe('Maestro flows', () => {
  it('has flows to check', () => {
    expect(flowFiles.length).toBeGreaterThanOrEqual(4);
  });

  it.each(flowFiles)('%s targets the app build', (file) => {
    expect(load(file).config.appId).toBe('com.greg.activelink.TicTacThree');
  });

  it.each(flowFiles)('%s runs start to finish against the real rules and labels', (file) => {
    const app = new App();
    const { commands } = load(file);
    commands.forEach((command, i) => {
      try {
        app.run(command);
      } catch (e) {
        throw new Error(`${file}, step ${i + 1} (${JSON.stringify(command)}): ${(e as Error).message}`);
      }
    });
  });

  it('would catch a flow whose moves no longer lead to the expected result', () => {
    const app = new App();
    app.run({ launchApp: { clearState: true } });
    app.run({ tapOn: 'Got it' });
    app.run({ tapOn: 'Top left, empty' });
    expect(() => app.run({ assertVisible: 'X wins!' })).toThrow(/not on screen/);
    expect(() => app.run({ tapOn: 'Top left, empty' })).toThrow(/not on screen/);
  });
});
