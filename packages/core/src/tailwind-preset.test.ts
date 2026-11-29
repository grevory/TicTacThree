import { tttPreset } from './tailwind-preset';
import { colors, lip, motion, radii } from './theme';

const { extend } = tttPreset.theme;

describe('tttPreset', () => {
  it('has a ttt colour for every theme colour, kebab-cased', () => {
    expect(extend.colors.ttt.ground).toBe(colors.ground);
    expect(extend.colors.ttt['tile-lip']).toBe(colors.tileLip);
    expect(extend.colors.ttt['on-ground-soft']).toBe(colors.onGroundSoft);
    expect(extend.colors.ttt['o-win']).toBe(colors.oWin);

    const solidCount = Object.keys(colors).length - 1; // all but the confetti list
    expect(Object.keys(extend.colors.ttt)).toHaveLength(solidCount + colors.confetti.length);
  });

  it('numbers the confetti colours', () => {
    colors.confetti.forEach((hex, i) => expect(extend.colors.ttt[`confetti-${i + 1}`]).toBe(hex));
  });

  it('uses the design fonts', () => {
    expect(extend.fontFamily.display[0]).toBe('Fredoka');
    expect(extend.fontFamily.body[0]).toBe('Nunito');
  });

  it('has a radius for every theme radius', () => {
    expect(extend.borderRadius).toEqual({
      tile: `${radii.tile}px`,
      tray: `${radii.tray}px`,
      card: `${radii.card}px`,
      button: `${radii.button}px`,
      'icon-button': `${radii.iconButton}px`,
    });
  });

  it('draws every lip as a solid shadow with no blur', () => {
    for (const shadow of Object.values(extend.boxShadow)) {
      expect(shadow).toMatch(/^0 \d+px 0 #[0-9A-F]{6}$/);
    }
  });

  it('gives each surface its design depth, and 2px when pressed', () => {
    expect(extend.boxShadow['lip-tile']).toBe(`0 ${lip.rest}px 0 ${colors.tileLip}`);
    expect(extend.boxShadow['lip-tray']).toBe(`0 ${lip.tray}px 0 ${colors.trayLip}`);
    expect(extend.boxShadow['lip-button']).toBe(`0 ${lip.small}px 0 ${colors.buttonLip}`);
    expect(extend.boxShadow['lip-go-pressed']).toBe(`0 ${lip.pressed}px 0 ${colors.goLip}`);
  });

  it('times the animations from the motion specs', () => {
    expect(extend.animation.wobble).toBe(`wobble ${motion.wobble.periodMs}ms ease-in-out infinite`);
    expect(extend.keyframes.wobble['62%'].transform).toBe('rotate(-8deg)');
    expect(extend.keyframes['pulse-win']['50%'].transform).toBe(`scale(${motion.pulse.scale})`);
  });
});
