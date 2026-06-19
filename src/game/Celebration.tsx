import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Confetti } from '@/components/Confetti';
import { AudioEngine } from '@/audio/AudioEngine';
import { ACHIEVEMENT_BY_ID } from '@/data/achievements';
import { colors, radius, spacing, typography } from '@/theme';

interface XpToast {
  id: number;
  amount: number;
  label?: string;
}

interface LevelUpPayload {
  level: number;
  title: string;
}

interface AchievementPayload {
  id: string;
}

interface CelebrationApi {
  /** Floating "+XP" toast with a soft pop + haptic. */
  xp: (amount: number, label?: string) => void;
  /** Full-screen mastery / completion celebration with confetti. */
  burst: (title: string, amount: number) => void;
  /** Achievement-unlocked banner. */
  achievement: (id: string) => void;
  /** Big level-up takeover. */
  levelUp: (payload: LevelUpPayload) => void;
}

const CelebrationContext = createContext<CelebrationApi | null>(null);

export function useCelebration(): CelebrationApi {
  const ctx = useContext(CelebrationContext);
  if (!ctx) throw new Error('useCelebration must be used within CelebrationProvider');
  return ctx;
}

export function CelebrationProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<XpToast[]>([]);
  const [confettiKey, setConfettiKey] = useState<number | null>(null);
  const [burst, setBurst] = useState<{ title: string; amount: number } | null>(null);
  const [achievement, setAchievement] = useState<AchievementPayload | null>(null);
  const [levelUp, setLevelUp] = useState<LevelUpPayload | null>(null);
  const toastId = useRef(0);

  const showXp = useCallback((amount: number, label?: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, amount, label }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 1400);
  }, []);

  const showBurst = useCallback((title: string, amount: number) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    void AudioEngine.playSuccess();
    setConfettiKey(Date.now());
    setBurst({ title, amount });
    setTimeout(() => setBurst(null), 2400);
  }, []);

  const showAchievement = useCallback((id: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    setConfettiKey(Date.now());
    setAchievement({ id });
    setTimeout(() => setAchievement(null), 2800);
  }, []);

  const showLevelUp = useCallback((payload: LevelUpPayload) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    void AudioEngine.playFanfare();
    setConfettiKey(Date.now());
    setLevelUp(payload);
  }, []);

  const api: CelebrationApi = {
    xp: showXp,
    burst: showBurst,
    achievement: showAchievement,
    levelUp: showLevelUp,
  };

  return (
    <CelebrationContext.Provider value={api}>
      {children}

      {/* Overlays */}
      {confettiKey !== null && (
        <Confetti key={confettiKey} onDone={() => setConfettiKey(null)} />
      )}

      <View pointerEvents="none" style={styles.toastLayer}>
        {toasts.map((t, i) => (
          <XpToastView key={t.id} toast={t} index={i} />
        ))}
      </View>

      {burst && <BurstView title={burst.title} amount={burst.amount} />}
      {achievement && <AchievementBanner id={achievement.id} />}
      {levelUp && (
        <LevelUpModal payload={levelUp} onDismiss={() => setLevelUp(null)} />
      )}
    </CelebrationContext.Provider>
  );
}

function XpToastView({ toast, index }: { toast: XpToast; index: number }) {
  const anim = useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.sequence([
      Animated.timing(anim, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.back(1.6)),
        useNativeDriver: true,
      }),
      Animated.delay(640),
      Animated.timing(anim, {
        toValue: 2,
        duration: 420,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  }, [anim]);

  const translateY = anim.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [20, 0, -36],
  });
  const opacity = anim.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1, 0] });

  return (
    <Animated.View
      style={[styles.xpToast, { opacity, transform: [{ translateY }], top: 8 + index * 4 }]}
    >
      <Text style={styles.xpToastText}>+{toast.amount} XP</Text>
      {toast.label ? <Text style={styles.xpToastLabel}>{toast.label}</Text> : null}
    </Animated.View>
  );
}

function BurstView({ title, amount }: { title: string; amount: number }) {
  const anim = useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.spring(anim, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }).start();
  }, [anim]);
  return (
    <View pointerEvents="none" style={styles.center}>
      <Animated.View
        style={[
          styles.burstCard,
          { opacity: anim, transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] },
        ]}
      >
        <Text style={styles.burstEmoji}>🎉</Text>
        <Text style={styles.burstTitle}>{title}</Text>
        <Text style={styles.burstXp}>+{amount} XP</Text>
      </Animated.View>
    </View>
  );
}

function AchievementBanner({ id }: { id: string }) {
  const def = ACHIEVEMENT_BY_ID[id];
  const anim = useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.spring(anim, { toValue: 1, friction: 7, tension: 70, useNativeDriver: true }).start();
  }, [anim]);
  if (!def) return null;
  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [-120, 0] });
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.achievementBanner, { opacity: anim, transform: [{ translateY }] }]}
    >
      <Text style={styles.achievementEmoji}>{def.icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.achievementOverline}>Achievement Unlocked</Text>
        <Text style={styles.achievementTitle}>{def.title}</Text>
      </View>
    </Animated.View>
  );
}

function LevelUpModal({ payload, onDismiss }: { payload: LevelUpPayload; onDismiss: () => void }) {
  const anim = useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.spring(anim, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }).start();
  }, [anim]);
  return (
    <Pressable style={styles.modalBackdrop} onPress={onDismiss}>
      <Animated.View
        style={[
          styles.levelUpCard,
          { opacity: anim, transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }] },
        ]}
      >
        <Text style={styles.levelUpOverline}>Level Up</Text>
        <Text style={styles.levelUpNumber}>{payload.level}</Text>
        <Text style={styles.levelUpTitle}>{payload.title}</Text>
        <Text style={styles.levelUpHint}>Tap to continue</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  toastLayer: {
    position: 'absolute',
    top: '32%',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  xpToast: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.gold,
    alignItems: 'center',
  },
  xpToastText: { ...typography.bodyStrong, color: colors.gold },
  xpToastLabel: { ...typography.caption, color: colors.mist },
  center: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  burstCard: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.gold,
  },
  burstEmoji: { fontSize: 44, marginBottom: spacing.sm },
  burstTitle: { ...typography.heading, textAlign: 'center' },
  burstXp: { ...typography.title, color: colors.gold, marginTop: spacing.sm },
  achievementBanner: {
    position: 'absolute',
    top: 56,
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  achievementEmoji: { fontSize: 32 },
  achievementOverline: { ...typography.overline, color: colors.gold },
  achievementTitle: { ...typography.subheading },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelUpCard: {
    alignItems: 'center',
    paddingHorizontal: spacing.xxxl,
    paddingVertical: spacing.xxl,
    borderRadius: radius.xl,
    backgroundColor: colors.ink,
    borderWidth: 2,
    borderColor: colors.gold,
  },
  levelUpOverline: { ...typography.overline, color: colors.gold },
  levelUpNumber: { fontSize: 88, fontWeight: '900', color: colors.gold, lineHeight: 96 },
  levelUpTitle: { ...typography.heading, marginTop: spacing.xs },
  levelUpHint: { ...typography.caption, marginTop: spacing.lg, color: colors.slate },
});
