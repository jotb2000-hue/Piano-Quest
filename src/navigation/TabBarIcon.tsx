import React from 'react';
import { Text, View } from 'react-native';
import { colors } from '@/theme';

/** Emoji-based tab icon with an active gold glow dot. */
export function TabBarIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', gap: 2 }}>
      <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.55 }}>{emoji}</Text>
      <View
        style={{
          width: 5,
          height: 5,
          borderRadius: 3,
          backgroundColor: focused ? colors.gold : 'transparent',
        }}
      />
    </View>
  );
}
