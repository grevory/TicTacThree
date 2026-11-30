import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors, lip, PLAYER_NAMES, playerCardLabel, playerStatus, radii, type Match, type Player } from '@tictacthree/core';
import { Lip } from './Lip';
import { Piece } from './Piece';

function Crown() {
  return (
    <View
      testID="crown"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{
        position: 'absolute',
        top: -14,
        right: 10,
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: colors.go,
        alignItems: 'center',
        justifyContent: 'center',
        // The same solid-lip rule, small: a 3pt gold lip.
        borderBottomWidth: 3,
        borderBottomColor: colors.goLip,
      }}
    >
      <Svg width={18} height={18} viewBox="0 0 24 24">
        <Path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z" stroke={colors.ink} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </Svg>
    </View>
  );
}

interface PlayerCardProps {
  match: Match;
  player: Player;
}

/** One player's card: raised and white on their turn (or when they've won), sunk and purple otherwise. */
export function PlayerCard({ match, player }: PlayerCardProps) {
  const { game } = match;
  const active = game.current === player; // the winner stays current once the game is won
  const won = game.winner === player;

  return (
    <View
      accessible
      accessibilityLabel={playerCardLabel(match, player)}
      testID={`player-card-${player}`}
      style={{ flex: 1, minWidth: 0, transform: [{ translateY: active ? -4 : 0 }] }}
    >
      <Lip
        color={active ? colors.cardActiveLip : colors.cardIdleLip}
        depth={lip.rest}
        radius={radii.card}
        surfaceStyle={{
          backgroundColor: active ? colors.cardActive : colors.cardIdle,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          paddingVertical: 12,
          paddingHorizontal: 14,
        }}
      >
        <Piece player={player} size={40} />
        <View style={{ flexShrink: 1, gap: 2 }}>
          <Text className={`font-display-semibold text-lg ${active ? 'text-ttt-ink' : 'text-ttt-on-ground'}`}>{PLAYER_NAMES[player]}</Text>
          <Text className={`font-body-bold text-[13px] ${active ? 'text-ttt-ink-soft' : 'text-ttt-on-ground-soft'}`}>
            {playerStatus(match, player)}
          </Text>
        </View>
      </Lip>
      {won && <Crown />}
    </View>
  );
}

/** Both cards side by side, Player 1 (X) first. */
export function PlayerCards({ match }: { match: Match }) {
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <PlayerCard match={match} player="X" />
      <PlayerCard match={match} player="O" />
    </View>
  );
}
