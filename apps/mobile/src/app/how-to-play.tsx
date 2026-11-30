import { useEffect, useRef, type ComponentRef } from 'react';
import { AccessibilityInfo, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { colors, HOW_TO_PLAY, lip, markHowToPlaySeen, type Player } from '@tictacthree/core';
import { ChunkyButton } from '../components/ChunkyButton';
import { HelpIcon } from '../components/Icons';
import { Lip } from '../components/Lip';
import { Piece } from '../components/Piece';
import { deviceStore } from '../storage';

/** A tiny tray-and-tile illustration from the canvas. Decorative. */
function MiniTile({ player, cracked = false }: { player: Player; cracked?: boolean }) {
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Lip color={colors.trayLip} depth={5} radius={20} surfaceStyle={{ backgroundColor: colors.tray, padding: 7 }}>
        <Lip color={colors.tileLip} depth={4} radius={14} surfaceStyle={{ width: 58, height: 50, backgroundColor: colors.tile, alignItems: 'center', justifyContent: 'center' }}>
          <Piece player={player} cracked={cracked} size={44} />
        </Lip>
      </Lip>
    </View>
  );
}

const CloseIcon = () => (
  <View accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.ink} strokeWidth={2.6} strokeLinecap="round">
      <Path d="M6 6l12 12M18 6L6 18" />
    </Svg>
  </View>
);

const BulbIcon = () => (
  <View accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={colors.ink} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M9 18h6" />
      <Path d="M10 21h4" />
      <Path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z" />
    </Svg>
  </View>
);

/**
 * How to play, as a sheet over the game (the "How to play" artboard). It opens by itself on first
 * launch (see the game screen), and however it closes (Got it, ×, swiping down, tapping outside,
 * Android Back) it's remembered on this device, because every one of those ends with this screen
 * going away. The ? button always brings it back.
 */
export default function HowToPlay() {
  const title = useRef<ComponentRef<typeof Text>>(null);

  useEffect(() => {
    // Start screen-reader focus on the title, like a dialog's heading.
    if (title.current) AccessibilityInfo.sendAccessibilityEvent(title.current, 'focus');
    return () => {
      markHowToPlaySeen(deviceStore);
    };
  }, []);

  const close = () => router.back();

  return (
    <ScrollView
      accessibilityViewIsModal
      className="bg-ttt-tile"
      contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 20, paddingBottom: 34, gap: 20 }}
    >
      <View className="flex-row items-center justify-between">
        <Text ref={title} role="heading" maxFontSizeMultiplier={1.5} className="font-display-bold text-[32px] text-ttt-ink">
          {HOW_TO_PLAY.title}
        </Text>
        <ChunkyButton variant="close" accessibilityLabel="Close" icon={<CloseIcon />} onPress={close} />
      </View>

      <View style={{ gap: 16 }}>
        <View className="flex-row items-center" style={{ gap: 16 }}>
          <MiniTile player="X" />
          <Text className="flex-1 font-body-bold text-base leading-[22px] text-ttt-ink">{HOW_TO_PLAY.rules[0]}</Text>
        </View>
        <View className="flex-row items-center" style={{ gap: 16 }}>
          <MiniTile player="X" cracked />
          <Text className="flex-1 font-body-bold text-base leading-[22px] text-ttt-ink">{HOW_TO_PLAY.rules[1]}</Text>
        </View>
        <Lip color={colors.tileLip} depth={lip.small} radius={20} surfaceStyle={{ backgroundColor: colors.cardActive, paddingVertical: 16, paddingHorizontal: 18, gap: 6 }}>
          <View className="flex-row items-center" style={{ gap: 8 }}>
            <BulbIcon />
            <Text role="heading" className="font-display-semibold text-lg text-ttt-ink">{HOW_TO_PLAY.tipTitle}</Text>
          </View>
          <Text className="font-body-bold text-[15px] leading-[22px] text-ttt-ink-soft">{HOW_TO_PLAY.tip}</Text>
        </Lip>
      </View>

      <View style={{ gap: 12 }}>
        <ChunkyButton variant="go" label={HOW_TO_PLAY.close} onPress={close} />
        <View accessible accessibilityLabel={HOW_TO_PLAY.reopenHint} className="flex-row items-center justify-center" style={{ gap: 6 }}>
          <Text className="font-body-bold text-sm text-ttt-ink-soft">Open this again any time with</Text>
          <View style={{ width: 22, height: 22, borderRadius: 7, backgroundColor: colors.button, alignItems: 'center', justifyContent: 'center' }}>
            <HelpIconSmall />
          </View>
          <Text className="font-body-bold text-sm text-ttt-ink-soft">the ? button.</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const HelpIconSmall = () => (
  <View style={{ transform: [{ scale: 0.64 }] }}>
    <HelpIcon />
  </View>
);
