// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { useMatch } from './useMatch';

const setup = () => renderHook(() => useMatch());
const play = (hook: ReturnType<typeof setup>, ...indexes: number[]) =>
  indexes.map((i) => {
    let ok = false;
    act(() => {
      ok = hook.result.current.makeMove(i);
    });
    return ok;
  });

describe('useMatch', () => {
  it('reports whether each move was allowed', () => {
    const hook = setup();
    expect(play(hook, 4, 4, 0)).toEqual([true, false, true]);
    expect(hook.result.current.game.moves).toEqual([4, 0]);
  });

  it('keeps the tally on rematch and clears it on reset', () => {
    const hook = setup();
    play(hook, 0, 3, 1, 4, 2);
    expect(hook.result.current.scores).toEqual({ X: 1, O: 0 });

    act(() => hook.result.current.rematch());
    expect(hook.result.current.game.moves).toEqual([]);
    expect(hook.result.current.scores).toEqual({ X: 1, O: 0 });

    act(() => hook.result.current.reset());
    expect(hook.result.current.scores).toEqual({ X: 0, O: 0 });
  });
});
