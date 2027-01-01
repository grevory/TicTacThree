import { useEffect } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, lip, type Player } from '@tictacthree/core';
import { ChunkyButton } from '../components/ChunkyButton';
import { HelpIcon, SoundIcon, VibrationIcon } from '../components/Icons';
import { Lip } from '../components/Lip';
import { Piece } from '../components/Piece';
import { useSettings } from '../feedback/useSettings';
import { shouldOpenHowToPlayOnLaunch } from '../firstLaunch';
import { SCREEN } from '../layout';

/** The little board on the canvas's Home artboard: a game in progress, X's oldest cracked. */
const PICTURE: (Player | null)[] = ['X', null, 'O', null, 'X', 'O', null, 'O', 'X'];

/** Decorative: it shows what the game looks like, so screen readers skip it. */
function BoardPicture() {
  return (
    <View testID="home-board" accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Lip color={colors.trayLip} depth={8} radius={26} style={{ width: 240 }} surfaceStyle={{ backgroundColor: colors.tray, padding: 10, gap: 8 }}>
        {[0, 3, 6].map((row) => (
          <View key={row} style={{ flexDirection: 'row', gap: 8 }}>
            {PICTURE.slice(row, row + 3).map((piece, i) => (
              <View key={i} style={{ flex: 1 }}>
                <Lip color={colors.tileLip} depth={lip.small} radius={16} surfaceStyle={{ height: 66, backgroundColor: colors.tile, alignItems: 'center', justifyContent: 'center' }}>
                  {piece && <Piece player={piece} cracked={row + i === 0} size={52} />}
                </Lip>
              </View>
            ))}
          </View>
        ))}
      </Lip>
    </View>
  );
}

/** A thin line with "or" in the middle, between the computer's buttons and Play a friend. Not read out. */
function OrDivider() {
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden className="flex-row items-center" style={{ gap: 12 }}>
      <View style={{ flex: 1, height: 2, borderRadius: 1, backgroundColor: colors.divider }} />
      <Text className="font-body-bold text-sm text-ttt-on-ground-soft">or</Text>
      <View style={{ flex: 1, height: 2, borderRadius: 1, backgroundColor: colors.divider }} />
    </View>
  );
}

/**
 * The app's first screen, from the canvas's Home artboard: play the computer (Easy or Hard), or a
 * friend on this phone. How to play opens over it on the first launch.
 */
export function HomeScreen() {
  useEffect(() => {
    shouldOpenHowToPlayOnLaunch().then((open) => {
      if (open) router.push('/how-to-play');
    });
  }, []);
  const { settings, toggleSound, toggleVibration } = useSettings();

  return (
    <SafeAreaView className="flex-1 bg-ttt-ground" edges={['top', 'bottom', 'left', 'right']}>
      {/* Scrolls only if it can't all fit (very large text). */}
      <ScrollView
        alwaysBounceVertical={false}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'space-between',
          gap: SCREEN.gap,
          paddingHorizontal: SCREEN.side,
          paddingTop: SCREEN.top,
          paddingBottom: SCREEN.bottom,
        }}
      >
        <View className="flex-row justify-end">
          <ChunkyButton variant="icon" accessibilityLabel="How to play" icon={<HelpIcon />} onPress={() => router.push('/how-to-play')} />
        </View>

        <View className="items-center" style={{ gap: 28 }}>
          <View className="items-center" style={{ gap: 10 }}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.3}
              className="font-display-bold text-[52px] leading-[56px] text-ttt-on-ground"
              style={{ textShadowColor: colors.trayLip, textShadowOffset: { width: 0, height: 5 }, textShadowRadius: 0 }}
            >
              Tic Tac Three
            </Text>
            <Text className="text-center font-body-bold text-[17px] text-ttt-on-ground-soft">Three pieces each. Your oldest pops off.</Text>
          </View>
          <BoardPicture />
        </View>

        <View style={{ gap: 18 }}>
          <View style={{ gap: 10 }}>
            <Text role="heading" className="text-center font-display-semibold text-lg text-ttt-on-ground">
              Play the computer
            </Text>
            <View className="flex-row" style={{ gap: 12 }}>
              <View className="flex-1">
                <ChunkyButton variant="go" label="Easy" accessibilityLabel="Play the computer, Easy" onPress={() => router.push('/play/computer/easy')} />
              </View>
              <View className="flex-1">
                <ChunkyButton variant="go" label="Hard" accessibilityLabel="Play the computer, Hard" onPress={() => router.push('/play/computer/hard')} />
              </View>
            </View>
          </View>
          <OrDivider />
          <ChunkyButton label="Play a friend" onPress={() => router.push('/play/friend')} />
          <View className="flex-row justify-center" style={{ gap: 12, paddingTop: 4 }}>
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
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
