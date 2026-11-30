import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { headline, hint, newGame } from '@tictacthree/core';

// Placeholder game screen: proves the shared core runs on mobile. The board arrives in M3.3.
export default function Play() {
  const game = newGame();
  return (
    <SafeAreaView className="flex-1 bg-ttt-ground px-6">
      <View className="flex-1 items-center justify-center gap-2">
        <Text role="heading" className="font-display-bold text-4xl text-ttt-on-ground">
          {headline(game)}
        </Text>
        <Text className="font-body-bold text-base text-ttt-on-ground-soft">{hint(game)}</Text>
      </View>
    </SafeAreaView>
  );
}
