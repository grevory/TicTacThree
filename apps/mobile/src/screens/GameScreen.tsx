import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, ScrollView, Text, useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  computerMoveText,
  FRIEND,
  matchHeadline,
  matchHint,
  matchSquareLabel,
  useMatch,
  type Mode,
  type Random,
} from '@tictacthree/core';
import { Board } from '../components/Board';
import { ChunkyButton } from '../components/ChunkyButton';
import { Confetti } from '../components/Confetti';
import { GameStatus } from '../components/GameStatus';
import { HelpIcon, HomeIcon, SoundIcon, VibrationIcon } from '../components/Icons';
import { PlayerCards } from '../components/PlayerCards';
import { useFeedback } from '../feedback/useFeedback';
import { useSettings } from '../feedback/useSettings';
import { fitBoard, SCREEN } from '../layout';
import { useComputerTurn } from '../useComputerTurn';

const heightOf = (e: LayoutChangeEvent) => e.nativeEvent.layout.height;

/** The line under the title against the computer, e.g. "vs Computer · Easy". None with a friend. */
export const modeLine = (mode: Mode): string | null =>
  mode.kind === 'computer' ? `vs Computer · ${mode.level === 'hard' ? 'Hard' : 'Easy'}` : null;

/** Back to Home, which ends this match: the tally starts again next time. */
const goHome = () => (router.canGoBack() ? router.back() : router.replace('/'));

interface GameScreenProps {
  /** A friend on the same phone, or the computer at a level. Fixed for the match. */
  mode?: Mode;
  /** The computer's dice, for tests. */
  random?: Random;
}

/**
 * The game screen: laid out as the "In play" artboard, as "vs Computer" while the computer moves,
 * and as "Win moment" once someone wins.
 */
export function GameScreen({ mode = FRIEND, random }: GameScreenProps) {
  const { match, game, makeMove, rematch } = useMatch(mode);
  // Against the computer: it moves by itself, and the board is locked while it thinks.
  const thinking = useComputerTurn(match, makeMove, random);
  const play = (index: number) => !thinking && makeMove(index);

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
            <ChunkyButton variant="icon" accessibilityLabel="Home" icon={<HomeIcon />} onPress={goHome} />
            <View className="items-center">
              <Text maxFontSizeMultiplier={1.3} className="font-display-bold text-2xl text-ttt-on-ground">
                Tic Tac Three
              </Text>
              {modeLine(mode) && (
                <Text maxFontSizeMultiplier={1.3} className="font-body-bold text-[13px] text-ttt-on-ground-soft">
                  {modeLine(mode)}
                </Text>
              )}
            </View>
            <ChunkyButton variant="icon" accessibilityLabel="How to play" icon={<HelpIcon />} onPress={() => router.push('/how-to-play')} />
          </View>
          <PlayerCards match={match} />
          <GameStatus
            game={game}
            text={{ headline: matchHeadline(match), hint: matchHint(match), lead: computerMoveText(match) }}
          />
        </View>

        <View className="items-center">
          <Board
            game={game}
            onPlay={play}
            width={board.width}
            labelFor={(index) => matchSquareLabel(match, index)}
            locked={thinking}
          />
        </View>

        <View testID="game-bottom" onLayout={(e) => setBottomHeight(heightOf(e))}>
        {won ? (
          // Home stays in the header, so Play again has the bottom to itself.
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
