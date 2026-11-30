import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { colors, doomedSquare, lip, radii, squareLabel, type Game } from '@tictacthree/core';
import { Lip } from './Lip';
import { Piece } from './Piece';

/** The design's board at 342pt wide; everything scales from these. */
const DESIGN = { width: 342, padding: 14, gap: 10, tile: 98, piece: 78, tileRadius: radii.tile, trayRadius: radii.tray };

interface SquareProps {
  game: Game;
  index: number;
  scale: number;
  onPlay: (index: number) => void;
}

function Square({ game, index, scale, onPlay }: SquareProps) {
  const [pressed, setPressed] = useState(false);
  const piece = game.board[index];
  const playable = game.winner === null && piece === null;

  return (
    <Pressable
      role="button"
      accessibilityLabel={squareLabel(game, index)}
      // Filled squares stay in the reading order and say "dimmed", like aria-disabled on web.
      accessibilityState={{ disabled: !playable }}
      disabled={!playable}
      onPress={() => onPlay(index)}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={{ flex: 1 }}
    >
      <Lip
        color={colors.tileLip}
        depth={lip.rest * scale}
        radius={DESIGN.tileRadius * scale}
        pressed={pressed && playable}
        surfaceStyle={{ height: DESIGN.tile * scale, backgroundColor: colors.tile, alignItems: 'center', justifyContent: 'center' }}
      >
        {piece && <Piece player={piece} cracked={doomedSquare(game) === index} size={DESIGN.piece * scale} />}
      </Lip>
    </Pressable>
  );
}

interface BoardProps {
  game: Game;
  onPlay: (index: number) => void;
  /** Board width in pt. Defaults to the design's 342. */
  width?: number;
}

/** The tray and its nine squares, read left to right, top to bottom. */
export function Board({ game, onPlay, width = DESIGN.width }: BoardProps) {
  const scale = width / DESIGN.width;
  const gap = DESIGN.gap * scale;
  const rows = [0, 3, 6];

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
            <Square key={index} game={game} index={index} scale={scale} onPlay={onPlay} />
          ))}
        </View>
      ))}
    </Lip>
  );
}
