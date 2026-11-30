import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, ScrollView, Text, useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMatch } from '@tictacthree/core';
import { Board } from '../components/Board';
import { ChunkyButton } from '../components/ChunkyButton';
import { Confetti } from '../components/Confetti';
import { GameStatus } from '../components/GameStatus';
import { HelpIcon, SoundIcon, VibrationIcon } from '../components/Icons';
import { PlayerCards } from '../components/PlayerCards';
import { useFeedback } from '../feedback/useFeedback';
import { useSettings } from '../feedback/useSettings';
import { shouldOpenHowToPlayOnLaunch } from '../firstLaunch';
import { fitBoard, SCREEN } from '../layout';

const heightOf = (e: LayoutChangeEvent) => e.nativeEvent.layout.height;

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
  // Sound and Vibration, remembered on this device, and the feedback they switch on and off.
  const { settings, toggleSound, toggleVibration } = useSettings();
  useFeedback(game, settings);

  const won = game.winner !== null;
  const playAgain = useRef<ComponentRef<typeof View>>(null);

  // Like autofocus on web: once someone wins, screen-reader focus lands on Play again.
  useEffect(() => {
    if (won && playAgain.current) AccessibilityInfo.sendAccessibilityEvent(playAgain.current, 'focus');
  }, [won]);

  // Size the board from the space actually left: the safe-area viewport minus the measured blocks
  // above and below it (which don't depend on the board, so this can't loop). Until the first
  // layout, the window and the design's default block heights stand in.
  const { width, height } = useWindowDimensions();
  const [viewport, setViewport] = useState({ width, height });
  const [topHeight, setTopHeight] = useState(244);
  const [bottomHeight, setBottomHeight] = useState(57);
  const board = fitBoard({ viewportWidth: viewport.width, viewportHeight: viewport.height, topHeight, bottomHeight });

  return (
    <SafeAreaView className="flex-1 bg-ttt-ground" edges={['top', 'bottom', 'left', 'right']}>
      {won && <Confetti width={width} />}
      {/* Scrolls only when even the smallest usable board can't fit (tiny screens, very large text). */}
      <ScrollView
        testID="game-scroll"
        scrollEnabled={board.overflows}
        alwaysBounceVertical={false}
        onLayout={(e) => setViewport({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'space-between',
          gap: SCREEN.gap,
          paddingHorizontal: SCREEN.side,
          paddingTop: SCREEN.top,
          paddingBottom: SCREEN.bottom,
        }}
      >
        <View testID="game-top" style={{ gap: 26 }} onLayout={(e) => setTopHeight(heightOf(e))}>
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
          <Board game={game} onPlay={makeMove} width={board.width} />
        </View>

        <View testID="game-bottom" onLayout={(e) => setBottomHeight(heightOf(e))}>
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
            accessibilityState={{ checked: settings.sound }}
            icon={<SoundIcon on={settings.sound} />}
            onPress={toggleSound}
          />
          <ChunkyButton
            variant="icon"
            role="switch"
            accessibilityLabel="Vibration"
            accessibilityState={{ checked: settings.vibration }}
            icon={<VibrationIcon on={settings.vibration} />}
            onPress={toggleVibration}
          />
        </View>
        )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
