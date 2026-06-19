import React from 'react';
import { Platform } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { colors, typography } from '@/theme';
import { RootStackParamList, TabParamList } from './types';
import { TabBarIcon } from './TabBarIcon';
import {
  AchievementsScreen,
  BossBattleScreen,
  ChordDetailScreen,
  ChordListScreen,
  EarGameScreen,
  EarTrainingScreen,
  HomeScreen,
  InversionDetailScreen,
  PracticeScreen,
  PracticeSessionScreen,
  ProducerScreen,
  ProfileScreen,
  ProgressionDetailScreen,
  ProgressionListScreen,
  ScaleDetailScreen,
  ScaleListScreen,
  TrainScreen,
} from '@/screens';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const TAB_ICON: Record<keyof TabParamList, string> = {
  Today: '⭐',
  Train: '🎼',
  Practice: '▶️',
  Ear: '👂',
  Profile: '👤',
};

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.slate,
        tabBarStyle: {
          backgroundColor: colors.ink,
          borderTopColor: 'rgba(255,255,255,0.06)',
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarIcon: ({ focused }) => <TabBarIcon emoji={TAB_ICON[route.name]} focused={focused} />,
      })}
    >
      <Tab.Screen name="Today" component={HomeScreen} />
      <Tab.Screen name="Train" component={TrainScreen} />
      <Tab.Screen name="Practice" component={PracticeScreen} />
      <Tab.Screen name="Ear" component={EarTrainingScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.black },
        headerTintColor: colors.gold,
        headerTitleStyle: { ...(typography.subheading as object), color: colors.white },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.black },
      }}
    >
      <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
      <Stack.Screen name="ScaleList" component={ScaleListScreen} options={{ title: 'Scales' }} />
      <Stack.Screen name="ScaleDetail" component={ScaleDetailScreen} options={{ title: 'Scale' }} />
      <Stack.Screen name="ChordList" component={ChordListScreen} options={{ title: 'Chords' }} />
      <Stack.Screen name="ChordDetail" component={ChordDetailScreen} options={{ title: 'Chord' }} />
      <Stack.Screen name="InversionDetail" component={InversionDetailScreen} options={{ title: 'Inversions' }} />
      <Stack.Screen name="ProgressionList" component={ProgressionListScreen} options={{ title: 'Progressions' }} />
      <Stack.Screen name="ProgressionDetail" component={ProgressionDetailScreen} options={{ title: 'Progression' }} />
      <Stack.Screen name="Producer" component={ProducerScreen} options={{ title: 'Producer Mode' }} />
      <Stack.Screen
        name="EarGame"
        component={EarGameScreen}
        options={{ title: 'Ear Training', presentation: 'fullScreenModal' }}
      />
      <Stack.Screen name="Achievements" component={AchievementsScreen} options={{ title: 'Achievements' }} />
      <Stack.Screen
        name="BossBattle"
        component={BossBattleScreen}
        options={{ title: 'Boss Battle', presentation: 'fullScreenModal' }}
      />
      <Stack.Screen
        name="PracticeSession"
        component={PracticeSessionScreen}
        options={{ title: 'Practice Session', presentation: 'fullScreenModal' }}
      />
    </Stack.Navigator>
  );
}
