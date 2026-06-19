import React from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { NoteName } from '@/types';
import { ALL_KEYS, displayNote } from '@/music/notes';
import { colors, radius, spacing } from '@/theme';
import { Txt } from './Txt';

/** Horizontal scroller to pick one of the 12 keys. */
export function KeySelector({
  value,
  onChange,
  accent = colors.gold,
}: {
  value: NoteName;
  onChange: (key: NoteName) => void;
  accent?: string;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {ALL_KEYS.map((key) => {
        const active = key === value;
        return (
          <Pressable
            key={key}
            onPress={() => {
              Haptics.selectionAsync().catch(() => undefined);
              onChange(key);
            }}
            style={[
              styles.chip,
              active ? { backgroundColor: accent } : { borderColor: 'rgba(255,255,255,0.14)', borderWidth: 1 },
            ]}
          >
            <Txt variant="bodyStrong" color={active ? colors.black : colors.cloud}>
              {displayNote(key)}
            </Txt>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm, paddingVertical: spacing.xs },
  chip: {
    minWidth: 46,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
});
