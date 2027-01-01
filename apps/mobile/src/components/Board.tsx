import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import {
  colors,
  diffEvents,
  doomedSquare,
  lip,
  pieceColors,
  radii,
  squareLabel,
  STRIKE_OPACITY,
  STRIKE_WIDTH,
  strikeEnds,
  type Game,
  type Player,
} from '@tictacthree/core';
import { useMotionAllowed } from '../motion';
import { AnimatedPiece } from './AnimatedPiece';
import { Lip } from './Lip';
import { PopChips } from './PopChips';

/** The design's board at 342pt wide; everything scales from these. */
const DESIGN = { width: 342, padding: 14, gap: 10, tile: 98, piece: 78, tileRadius: radii.tile, trayRadius: radii.tray };

/** The board's full height (tray, three rows of lipped tiles, the tray's lip) at the design width. */
const DESIGN_HEIGHT = DESIGN.padding * 2 + DESIGN.tile * 3 + lip.rest * 3 + DESIGN.gap * 2 + lip.tray;

/** Everything scales together, so height is a fixed multiple of width. */
export const boardHeightForWidth = (width: number) => (width * DESIGN_HEIGHT) / DESIGN.width;
export const boardWidthForHeight = (height: number) => (height * DESIGN.width) / DESIGN_HEIGHT;

/** Width of one tile at a given board width (tiles are square-ish: 98pt tall at 342pt wide). */
export const tileSizeForWidth = (width: number) => (width - (DESIGN.padding * 2 + DESIGN.gap * 2) * (width / DESIGN.width)) / 3;

interface SquareProps {
  game: Game;
  index: number;
  scale: number;
  onPlay: (index: number) => void;
  label: string;
  locked: boolean;
  /** The piece that just popped off this square, while its chips are flying. */
  popped: { player: Player; id: number } | null;
  onPopDone: (index: number) => void;
}

function Square({ game, index, scale, onPlay, label, locked, popped, onPopDone }: SquareProps) {
  const [pressed, setPressed] = useState(false);
  const piece = game.board[index];
  const playable = !locked && game.winner === null && piece === null;
  // Tiles in the winning line take the winner's tint.
  const tint = game.winner && game.line?.includes(index) ? pieceColors[game.winner] : null;

  return (
    <Pressable
      role="button"
      accessibilityLabel={label}
      // Filled squares stay in the reading order and say "dimmed", like aria-disabled on web.
      accessibilityState={{ disabled: !playable }}
      disabled={!playable}
      onPress={() => onPlay(index)}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={{ flex: 1 }}
    >
      <Lip
        color={tint ? tint.winLip : colors.tileLip}
        depth={lip.rest * scale}
        radius={DESIGN.tileRadius * scale}
        pressed={pressed && playable}
        surfaceStyle={{ height: DESIGN.tile * scale, backgroundColor: tint ? tint.win : colors.tile, alignItems: 'center', justifyContent: 'center' }}
      >
        {piece && (
          // Keyed by the move that placed it, so only a newly placed piece mounts (and drops in).
          <AnimatedPiece
            key={game.moves.lastIndexOf(index)}
            player={piece}
            cracked={doomedSquare(game) === index}
            size={DESIGN.piece * scale}
          />
        )}
        {popped && <PopChips key={popped.id} player={popped.player} size={DESIGN.tile * scale} onDone={() => onPopDone(index)} />}
      </Lip>
    </Pressable>
  );
}

interface BoardProps {
  game: Game;
  onPlay: (index: number) => void;
  /** Board width in pt. Defaults to the design's 342. */
  width?: number;
  /** Each square's screen-reader name. Defaults to the core's labels for a game between two people. */
  labelFor?: (index: number) => string;
  /** No square can be played, e.g. while the computer makes its move. */
  locked?: boolean;
}

/**
 * The gold strike through the winning line, drawn over the tiles. Decorative: the headline, the
 * tinted tiles and the announcement already say who won. Board units (0-3, square centres at
 * 0.5/1.5/2.5) from the core are mapped onto the real tile positions here.
 */
function Strike({ line, scale, width }: { line: readonly number[]; scale: number; width: number }) {
  const padding = DESIGN.padding * scale;
  const gap = DESIGN.gap * scale;
  const tileW = (width - padding * 2 - gap * 2) / 3;
  const tileH = DESIGN.tile * scale;
  const pitchX = tileW + gap;
  const pitchY = tileH + lip.rest * scale + gap;
  const x = (u: number) => padding + tileW / 2 + (u - 0.5) * pitchX;
  const y = (u: number) => padding + tileH / 2 + (u - 0.5) * pitchY;

  const e = strikeEnds(line);
  const [x1, y1, x2, y2] = [x(e.x1), y(e.y1), x(e.x2), y(e.y2)];
  const strokeWidth = STRIKE_WIDTH * pitchX;
  const height = padding * 2 + tileH * 3 + lip.rest * scale * 3 + gap * 2;
  const lipOffset = 5 * scale;
  // A short shine along the first quarter, nudged off the centre line like the canvas.
  const [sx2, sy2] = [x1 + (x2 - x1) * 0.25, y1 + (y2 - y1) * 0.25];

  return (
    <View
      testID="strike"
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      // One opacity for the whole strike, so the lip doesn't show through the gold as a darker band.
      style={{ position: 'absolute', left: 0, top: 0, opacity: STRIKE_OPACITY }}
    >
      <Svg width={width} height={height}>
        <Line x1={x1} y1={y1 + lipOffset} x2={x2} y2={y2 + lipOffset} stroke={colors.goLip} strokeWidth={strokeWidth} strokeLinecap="round" />
        <Line testID="strike-line" x1={x1} y1={y1} x2={x2} y2={y2} stroke={colors.go} strokeWidth={strokeWidth} strokeLinecap="round" />
        <Line x1={x1 - 3 * scale} y1={y1 + 3 * scale} x2={sx2 - 3 * scale} y2={sy2 + 3 * scale} stroke={colors.shine} strokeOpacity={0.6} strokeWidth={4 * scale} strokeLinecap="round" />
      </Svg>
    </View>
  );
}

/** The tray and its nine squares, read left to right, top to bottom. */
export function Board({ game, onPlay, width = DESIGN.width, labelFor = (i) => squareLabel(game, i), locked = false }: BoardProps) {
  const scale = width / DESIGN.width;
  const gap = DESIGN.gap * scale;
  const rows = [0, 3, 6];
  const moving = useMotionAllowed();

  // Pops come from the shared game events, the same ones that will drive sound and haptics.
  const [pops, setPops] = useState<Record<number, { player: Player; id: number }>>({});
  const previous = useRef(game);
  useEffect(() => {
    const events = diffEvents(previous.current, game);
    previous.current = game;
    if (!moving || events.length === 0) return;
    setPops((current) => {
      let next = events.some((e) => e.type === 'reset') ? {} : { ...current };
      for (const e of events) {
        if (e.type === 'pop') next = { ...next, [e.square]: { player: e.player, id: game.moves.length } };
      }
      return next;
    });
  }, [game, moving]);
  const clearPop = (index: number) =>
    setPops(({ [index]: _done, ...rest }) => rest);

  return (
    <Lip
      color={colors.trayLip}
      depth={lip.tray * scale}
      radius={DESIGN.trayRadius * scale}
      style={{ width }}
      surfaceStyle={{ backgroundColor: colors.tray, padding: DESIGN.padding * scale, gap }}
    >
      {rows.map((start) => (
        <View key={start} style={{ flexDirection: 'row', gap }}>
          {[start, start + 1, start + 2].map((index) => (
            <Square
              key={index}
              game={game}
              index={index}
              scale={scale}
              onPlay={onPlay}
              label={labelFor(index)}
              locked={locked}
              popped={pops[index] ?? null}
              onPopDone={clearPop}
            />
          ))}
        </View>
      ))}
      {game.line && <Strike line={game.line} scale={scale} width={width} />}
    </Lip>
  );
}
