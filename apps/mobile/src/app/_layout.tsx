import '../../global.css';

import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
// Per-weight imports: the package index would bundle every weight (21 files) for the 3 we use.
import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka/600SemiBold';
import { Fredoka_700Bold } from '@expo-google-fonts/fredoka/700Bold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { colors } from '@tictacthree/core';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({ Fredoka_600SemiBold, Fredoka_700Bold, Nunito_700Bold });

  useEffect(() => {
    // Hide the splash once fonts are ready, or if they fail: system fonts beat a stuck splash.
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.ground } }}>
      {/* A native sheet: swipe down, tap outside or Android Back all close it, sized to its content. */}
      <Stack.Screen
        name="how-to-play"
        options={{
          presentation: 'formSheet',
          sheetAllowedDetents: 'fitToContents',
          sheetGrabberVisible: true,
          sheetCornerRadius: 34,
          contentStyle: { backgroundColor: colors.tile },
        }}
      />
    </Stack>
  );
}
