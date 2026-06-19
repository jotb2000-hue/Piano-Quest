import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/theme';
import { ProgressRing } from './ProgressRing';
import { Txt } from './Txt';
import { Pill } from './Pill';

export interface SkillNode {
  id: string;
  title: string;
  subtitle?: string;
  /** 0..1 progress shown in the node ring. */
  progress: number;
  mastered?: boolean;
  locked?: boolean;
  /** Short badge text, e.g. "3 / 12". */
  badge?: string;
  /** Emoji shown in the node center when not mastered/locked. */
  icon?: string;
  accent?: string;
}

const RAIL_WIDTH = 64;
const NODE_SIZE = 48;

/**
 * A vertical skill-tree path: connected node rings down a rail, each with a
 * content card. Nodes visually communicate locked / in-progress / mastered.
 */
export function SkillTree({
  nodes,
  onPressNode,
}: {
  nodes: SkillNode[];
  onPressNode?: (node: SkillNode) => void;
}) {
  return (
    <View style={styles.container}>
      {/* Continuous connector line behind the rail. */}
      {nodes.length > 1 ? (
        <View style={[styles.spine, { left: RAIL_WIDTH / 2 - 1 }]} pointerEvents="none" />
      ) : null}

      {nodes.map((node) => {
        const accent = node.accent ?? colors.gold;
        const ringColor = node.locked ? colors.faint : node.mastered ? colors.emerald : accent;
        const center = node.locked ? '🔒' : node.mastered ? '✓' : node.icon ?? '';
        return (
          <Pressable
            key={node.id}
            onPress={() => !node.locked && onPressNode?.(node)}
            disabled={node.locked}
            style={({ pressed }) => [styles.row, { opacity: node.locked ? 0.55 : pressed ? 0.85 : 1 }]}
          >
            <View style={styles.rail}>
              <View style={[styles.nodeBg, { borderColor: ringColor }]}>
                <ProgressRing
                  size={NODE_SIZE}
                  strokeWidth={4}
                  progress={node.mastered ? 1 : node.progress}
                  color={ringColor}
                  centerLabel={center}
                />
              </View>
            </View>

            <View style={[styles.card, { borderColor: node.locked ? 'rgba(255,255,255,0.06)' : `${ringColor}55` }]}>
              <View style={styles.cardHeader}>
                <Txt variant="subheading" numberOfLines={1} style={{ flex: 1 }}>
                  {node.title}
                </Txt>
                {node.badge ? (
                  <Pill label={node.badge} color={node.mastered ? colors.emerald : accent} />
                ) : null}
              </View>
              {node.subtitle ? (
                <Txt variant="caption" numberOfLines={2}>
                  {node.subtitle}
                </Txt>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'relative' },
  spine: {
    position: 'absolute',
    top: NODE_SIZE / 2,
    bottom: NODE_SIZE / 2,
    width: 2,
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  rail: { width: RAIL_WIDTH, alignItems: 'center' },
  nodeBg: {
    width: NODE_SIZE + 8,
    height: NODE_SIZE + 8,
    borderRadius: (NODE_SIZE + 8) / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ink,
    borderWidth: 1,
  },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: 2,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
