import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DarkTheme, Theme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { colors } from '@/theme';
import { RootNavigator } from '@/navigation/RootNavigator';
import { CelebrationProvider } from '@/game/Celebration';
import { AudioEngine } from '@/audio/AudioEngine';
import { useGameStore } from '@/store/useGameStore';

const navTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.black,
    card: colors.ink,
    text: colors.white,
    primary: colors.gold,
    border: 'rgba(255,255,255,0.06)',
    notification: colors.gold,
  },
};

export default function App() {
  const [hydrated, setHydrated] = useState(useGameStore.persist.hasHydrated());

  useEffect(() => {
    void AudioEngine.init();
    if (!hydrated) {
      const unsub = useGameStore.persist.onFinishHydration(() => setHydrated(true));
      // Safety: if already hydrated between render and effect.
      if (useGameStore.persist.hasHydrated()) setHydrated(true);
      return unsub;
    }
    return undefined;
  }, [hydrated]);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.black }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        {hydrated ? (
          <NavigationContainer theme={navTheme}>
            <CelebrationProvider>
              <RootNavigator />
            </CelebrationProvider>
          </NavigationContainer>
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.black }}>
            <ActivityIndicator color={colors.gold} size="large" />
          </View>
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
