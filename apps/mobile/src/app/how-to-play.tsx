import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { HOW_TO_PLAY } from '@tictacthree/core';

// Placeholder sheet: the designed version, opening once on first run, arrives in M3.8.
export default function HowToPlay() {
  return (
    <View className="flex-1 gap-4 bg-ttt-tile p-6">
      <Text role="heading" className="font-display-bold text-3xl text-ttt-ink">
        {HOW_TO_PLAY.title}
      </Text>
      {HOW_TO_PLAY.rules.map((rule) => (
        <Text key={rule} className="font-body-bold text-base text-ttt-ink">
          {rule}
        </Text>
      ))}
      <Pressable
        role="button"
        onPress={() => router.back()}
        className="min-h-[44px] items-center rounded-button bg-ttt-go py-4"
      >
        <Text className="font-display-bold text-xl text-ttt-ink">{HOW_TO_PLAY.close}</Text>
      </Pressable>
    </View>
  );
}
