import { View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { colors, CRACK, O_PIECE, PIECE_LIP_OFFSET, PIECE_VIEWBOX, pieceColors, X_PIECE, type Player } from '@tictacthree/core';

interface PieceProps {
  player: Player;
  /** Draw the crack: this piece pops off on its owner's next move. */
  cracked?: boolean;
  size: number;
}

const round = { strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;

/**
 * An X or O drawn from the shared design artwork: a lip offset below, the body, then a white shine.
 * Decorative only, so screen readers skip it: the square's label says what's there.
 */
export function Piece({ player, cracked = false, size }: PieceProps) {
  const { fill, lip } = pieceColors[player];
  const shine = player === 'X' ? X_PIECE.shine : O_PIECE.shine;

  const body = (stroke: string, testID: string) =>
    player === 'X' ? (
      <Path testID={testID} d={X_PIECE.body.d} stroke={stroke} strokeWidth={X_PIECE.body.strokeWidth} {...round} />
    ) : (
      <Circle
        testID={testID}
        cx={O_PIECE.body.cx}
        cy={O_PIECE.body.cy}
        r={O_PIECE.body.r}
        stroke={stroke}
        strokeWidth={O_PIECE.body.strokeWidth}
        fill="none"
      />
    );

  return (
    <View
      testID={`piece-${player}`}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{ width: size, height: size }}
    >
      <Svg width={size} height={size} viewBox={PIECE_VIEWBOX}>
        <G transform={`translate(0 ${PIECE_LIP_OFFSET})`}>{body(lip, 'piece-lip')}</G>
        {body(fill, 'piece-body')}
        <Path testID="piece-shine" d={shine.d} stroke={colors.shine} strokeOpacity={0.5} strokeWidth={shine.strokeWidth} {...round} />
        {cracked &&
          CRACK.map(({ d, strokeWidth }) => (
            <Path key={d} testID="piece-crack" d={d} stroke={colors.shine} strokeWidth={strokeWidth} {...round} />
          ))}
      </Svg>
    </View>
  );
}
