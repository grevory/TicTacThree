import { act, render, screen, userEvent, within } from '@testing-library/react-native';
import { getAnimatedStyle as getAnimatedStyleUntyped } from 'react-native-reanimated';
import { deriveState, motion, newGame, SQUARE_NAMES, useMatch } from '@tictacthree/core';
import { useMotionAllowed, WOBBLE_STEPS, wobbleDurations } from '../motion';
import { AnimatedPiece } from './AnimatedPiece';
import { Board } from './Board';
import { GameStatus } from './GameStatus';

jest.mock('../motion', () => ({ ...jest.requireActual('../motion'), useMotionAllowed: jest.fn(() => true) }));
const setMotion = (allowed: boolean) => (useMotionAllowed as jest.Mock).mockReturnValue(allowed);

// TypeScript picks Reanimated's web stub, getAnimatedStyle(): void; Jest runs the native one,
// which takes an element and returns its current animated style.
type AnimatedStyle = { transform?: Record<string, number | string>[] };
const getAnimatedStyle = getAnimatedStyleUntyped as unknown as (element: unknown) => AnimatedStyle;

const hidden = { includeHiddenElements: true };
const transformOf = (testID: string) => {
  const t = getAnimatedStyle(screen.getByTestId(testID, hidden)).transform ?? [];
  return Object.assign({}, ...t) as { scale?: number; rotate?: string };
};
const advance = async (ms: number) => {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
};

beforeEach(() => {
  jest.useFakeTimers();
  setMotion(true);
});
afterEach(() => jest.useRealTimers());

describe('wobble timing', () => {
  it('matches the design keyframes and adds up to one 1.8s cycle', () => {
    expect(WOBBLE_STEPS.map((s) => s.deg)).toEqual([0, -8, 7, -5, 3, 0]);
    expect(wobbleDurations()[0]).toBe(990); // still for the first 55%
    expect(wobbleDurations().reduce((a, b) => a + b, 0)).toBe(motion.wobble.periodMs);
  });
});

describe('AnimatedPiece', () => {
  it('drops in from 0.6, overshoots, and settles at full size within 220ms', async () => {
    await render(<AnimatedPiece player="X" cracked={false} size={78} />);
    expect(transformOf('animated-piece').scale).toBeCloseTo(0.6, 1);
    await advance(motion.drop.durationMs + 50);
    expect(transformOf('animated-piece').scale).toBeCloseTo(1, 2);
  });

  it('wobbles while cracked: still at first, then tips to -8°', async () => {
    await render(<AnimatedPiece player="X" cracked size={78} />);
    await advance(500);
    expect(transformOf('animated-piece').rotate).toBe('0deg');
    await advance(990 - 500 + 126);
    expect(parseFloat(transformOf('animated-piece').rotate!)).toBeCloseTo(-8, 0);
  });

  it('does not wobble when not cracked', async () => {
    await render(<AnimatedPiece player="O" cracked={false} size={78} />);
    await advance(1200);
    expect(transformOf('animated-piece').rotate).toBe('0deg');
  });

  describe('with Reduce Motion', () => {
    beforeEach(() => setMotion(false));

    it('appears at full size straight away', async () => {
      await render(<AnimatedPiece player="X" cracked={false} size={78} />);
      expect(transformOf('animated-piece').scale).toBe(1);
    });

    it('keeps the crack but holds it still', async () => {
      await render(<AnimatedPiece player="X" cracked size={78} />);
      await advance(1200);
      expect(transformOf('animated-piece').rotate).toBe('0deg');
      expect(screen.getAllByTestId('piece-crack', hidden)).toHaveLength(2);
    });
  });
});

function Harness() {
  const { game, makeMove } = useMatch();
  return <Board game={game} onPlay={makeMove} />;
}
const at = (index: number) => screen.getByRole('button', { name: new RegExp(`^${SQUARE_NAMES[index]},`) });

describe('pop', () => {
  const user = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const play = async (...indexes: number[]) => {
    const u = user();
    for (const i of indexes) await u.press(at(i));
  };

  it('bursts the popped piece into chips on its square, gone after 300ms', async () => {
    await render(<Harness />);
    await play(0, 3, 1, 4, 5, 8, 6); // X's 4th piece pops X's oldest, on square 0
    expect(within(at(0)).getByTestId('pop-chips', hidden)).toBeTruthy();
    expect(screen.getAllByTestId('pop-chips', hidden)).toHaveLength(1);
    await advance(motion.pop.durationMs + 100);
    expect(screen.queryAllByTestId('pop-chips', hidden)).toHaveLength(0);
  });

  it('skips the burst with Reduce Motion: the piece simply goes', async () => {
    setMotion(false);
    await render(<Harness />);
    await play(0, 3, 1, 4, 5, 8, 6);
    expect(screen.queryAllByTestId('pop-chips', hidden)).toHaveLength(0);
    expect(at(0)).toHaveAccessibleName('Top left, empty');
  });

  it('only drops the newly placed piece, not the ones already down', async () => {
    await render(<Harness />);
    await play(4);
    await advance(400);
    await play(0);
    const pieces = screen.getAllByTestId('animated-piece', hidden);
    const scales = pieces.map((p) => (getAnimatedStyle(p).transform ?? []).find((t) => 'scale' in t)!.scale);
    // Square 0 (just placed) is mid-drop; square 4 stays at rest.
    expect(scales).toEqual([expect.any(Number), 1]);
    expect(scales[0]).toBeLessThan(1);
  });
});

describe('headline pulse', () => {
  it('pulses "X wins!" up to 1.06', async () => {
    await render(<GameStatus game={deriveState([0, 3, 1, 4, 2])} />);
    await advance(motion.pulse.periodMs / 2);
    expect(transformOf('headline-pulse').scale).toBeCloseTo(motion.pulse.scale, 2);
  });

  it('holds still while playing', async () => {
    await render(<GameStatus game={newGame()} />);
    await advance(motion.pulse.periodMs);
    expect(transformOf('headline-pulse').scale).toBe(1);
  });

  it('holds still with Reduce Motion', async () => {
    setMotion(false);
    await render(<GameStatus game={deriveState([0, 3, 1, 4, 2])} />);
    await advance(motion.pulse.periodMs / 2);
    expect(transformOf('headline-pulse').scale).toBe(1);
  });
});
