import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Text, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMatch } from '@tictacthree/core';
import { Board } from '../components/Board';
import { ChunkyButton } from '../components/ChunkyButton';
import { Confetti } from '../components/Confetti';
import { GameStatus } from '../components/GameStatus';
import { HelpIcon, SoundIcon, VibrationIcon } from '../components/Icons';
import { PlayerCards } from '../components/PlayerCards';
import { shouldOpenHowToPlayOnLaunch } from '../firstLaunch';

/** Side padding from the design (24pt each side at 390 wide). */
const SIDE = 24;

/**
 * The game screen, and the app's first screen: laid out as the "In play" artboard, and as
 * "Win moment" once someone wins. There's no Home screen until there's something to choose
 * between (online play, progress); the canvas keeps a Home design for then.
 */
export default function Game() {
  const { match, game, makeMove, rematch } = useMatch();

  // First launch on this device: open How to play over the game.
  useEffect(() => {
    shouldOpenHowToPlayOnLaunch().then((open) => {
      if (open) router.push('/how-to-play');
    });
  }, []);
  // Stubbed until M4 wires sound and haptics (and remembers these on the device).
  const [sound, setSound] = useState(true);
  const [vibration, setVibration] = useState(true);

  const won = game.winner !== null;
  const playAgain = useRef<ComponentRef<typeof View>>(null);

  // Like autofocus on web: once someone wins, screen-reader focus lands on Play again.
  useEffect(() => {
    if (won && playAgain.current) AccessibilityInfo.sendAccessibilityEvent(playAgain.current, 'focus');
  }, [won]);

  const { width, height } = useWindowDimensions();
  // As wide as the screen allows, but never so tall that the rest of the screen is squeezed out.
  const boardWidth = Math.min(width - SIDE * 2, height * 0.45, 460);

  return (
    <SafeAreaView className="flex-1 bg-ttt-ground" edges={['top', 'bottom', 'left', 'right']}>
      {won && <Confetti width={width} />}
      <View className="flex-1 justify-between" style={{ paddingHorizontal: SIDE, paddingTop: 12, paddingBottom: 16 }}>
        <View style={{ gap: 26 }}>
          <View className="flex-row items-center justify-between">
            {/* Balances the ? button so the title stays centred. */}
            <View style={{ width: 48 }} />
            <Text maxFontSizeMultiplier={1.3} className="font-display-bold text-2xl text-ttt-on-ground">
              Tic Tac Three
            </Text>
            <ChunkyButton variant="icon" accessibilityLabel="How to play" icon={<HelpIcon />} onPress={() => router.push('/how-to-play')} />
          </View>
          <PlayerCards match={match} />
          <GameStatus game={game} />
        </View>

        <View className="items-center">
          <Board game={game} onPlay={makeMove} width={boardWidth} />
        </View>

        {won ? (
          // The design pairs Play again with Home; there's no Home button for now.
          <ChunkyButton ref={playAgain} variant="go" label="Play again" onPress={rematch} />
        ) : (
        <View className="flex-row items-center" style={{ gap: 12 }}>
          <View className="flex-1">
            <ChunkyButton label="New game" onPress={rematch} />
          </View>
          <ChunkyButton
            variant="icon"
            role="switch"
            accessibilityLabel="Sound"
            accessibilityState={{ checked: sound }}
            icon={<SoundIcon on={sound} />}
            onPress={() => setSound((on) => !on)}
          />
          <ChunkyButton
            variant="icon"
            role="switch"
            accessibilityLabel="Vibration"
            accessibilityState={{ checked: vibration }}
            icon={<VibrationIcon on={vibration} />}
            onPress={() => setVibration((on) => !on)}
          />
        </View>
        )}
      </View>
    </SafeAreaView>
  );
}
