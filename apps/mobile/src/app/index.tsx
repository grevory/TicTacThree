import { useEffect } from 'react';
import { Link, router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { shouldOpenHowToPlayOnLaunch } from '../firstLaunch';

// Placeholder Home: the designed screen arrives in a later step.
export default function Home() {
  // First launch on this device: open How to play over Home.
  useEffect(() => {
    shouldOpenHowToPlayOnLaunch().then((open) => {
      if (open) router.push('/how-to-play');
    });
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-ttt-ground px-6">
      <View className="flex-1 items-center justify-center gap-8">
        <Text role="heading" className="font-display-bold text-5xl text-ttt-on-ground">
          Tic Tac Three
        </Text>
        <Link href="/play" asChild>
          <Pressable role="button" className="min-h-[44px] rounded-button bg-ttt-go px-8 py-4">
            <Text className="font-display-bold text-xl text-ttt-ink">Play on this phone</Text>
          </Pressable>
        </Link>
        <Link href="/how-to-play" asChild>
          <Pressable role="button" className="min-h-[44px] rounded-button bg-ttt-button px-8 py-3">
            <Text className="font-display-semibold text-lg text-ttt-on-ground">How to play</Text>
          </Pressable>
        </Link>
      </View>
    </SafeAreaView>
  );
}
