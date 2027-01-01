import { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';

// Shared colors (same palette as the prototype)
export const C = {
  primary: '#2563EB',
  primaryTint: '#EFF6FF',
  success: '#059669',
  successTint: '#ECFDF5',
  danger: '#DC2626',
  dangerTint: '#FEF2F2',
  bg: '#F8FAFC',
  surface: '#FFFFFF',
  text: '#0F172A',
  textSec: '#475569',
  muted: '#94A3B8',
  border: '#E2E8F0',
  dark: '#0F172A',
  darkCard: '#1E293B',
  darkBorder: '#334155',
};

export const S = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  content: { padding: 20, paddingTop: 56, paddingBottom: 32 },
  h1: { fontSize: 22, fontWeight: '700', color: C.text },
  h2: { fontSize: 15, fontWeight: '600', color: C.text, marginBottom: 10 },
  sub: { fontSize: 13, color: C.textSec, lineHeight: 19 },
  caption: { fontSize: 12, color: C.muted, fontWeight: '500' },
  card: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  label: { fontSize: 12, fontWeight: '600', color: C.textSec, marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    backgroundColor: C.surface,
    color: C.text,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badge: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: C.primaryTint,
  },
  badgeText: { fontSize: 11, fontWeight: '600', color: C.primary },
  back: { color: C.primary, fontWeight: '600', fontSize: 14, marginBottom: 12 },
});

type BtnVariant = 'primary' | 'secondary' | 'outline' | 'danger';

const btnColors: Record<BtnVariant, { bg: string; fg: string; border: string }> = {
  primary: { bg: C.primary, fg: '#FFFFFF', border: C.primary },
  secondary: { bg: C.primaryTint, fg: C.primary, border: C.primaryTint },
  outline: { bg: C.surface, fg: C.text, border: C.border },
  danger: { bg: C.danger, fg: '#FFFFFF', border: C.danger },
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  textColor,
}: {
  title: string;
  onPress: () => void;
  variant?: BtnVariant;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textColor?: string;
}) {
  const c = btnColors[variant];
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      useNativeDriver: true,
      speed: 40,
      bounciness: 4,
    }).start();
  };

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={() => animateTo(0.97)}
        onPressOut={() => animateTo(1)}
        disabled={disabled || loading}
        style={{
          backgroundColor: c.bg,
          borderColor: c.border,
          borderWidth: 1,
          borderRadius: 10,
          paddingVertical: 13,
          paddingHorizontal: 16,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.6 : 1,
        }}
      >
        {loading ? (
          <ActivityIndicator color={c.fg} />
        ) : (
          <Text style={{ color: textColor ?? c.fg, fontSize: 14, fontWeight: '600' }}>{title}</Text>
        )}
      </Pressable>
    </Animated.View>
  );
}

export function PulseRing({ color = '#60A5FA', size = 84 }: { color?: string; size?: number }) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(pulse, {
        toValue: 1,
        duration: 1600,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.55] });
  const ringOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] });

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: color,
          transform: [{ scale: ringScale }],
          opacity: ringOpacity,
        }}
      />
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: 'rgba(37, 99, 235, 0.16)',
          borderWidth: 1.5,
          borderColor: 'rgba(96, 165, 250, 0.5)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator size="large" color={color} />
      </View>
    </View>
  );
}

export function Pill({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={{
        paddingVertical: 7,
        paddingHorizontal: 12,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: selected ? C.primary : C.border,
        backgroundColor: selected ? C.primaryTint : C.surface,
      }}
    >
      <Text style={{ fontSize: 12, fontWeight: '600', color: selected ? C.primary : C.textSec }}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Badge({ text, tone = 'blue' }: { text: string; tone?: 'blue' | 'green' | 'neutral' }) {
  const tones = {
    blue: { bg: C.primaryTint, fg: C.primary },
    green: { bg: C.successTint, fg: C.success },
    neutral: { bg: '#F1F5F9', fg: C.textSec },
  };
  const t = tones[tone];
  return (
    <Text
      style={{
        alignSelf: 'flex-start',
        backgroundColor: t.bg,
        color: t.fg,
        fontSize: 11,
        fontWeight: '600',
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 6,
        overflow: 'hidden',
      }}
    >
      {text}
    </Text>
  );
}

export const LEVEL_LABEL: Record<string, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  ielts: 'IELTS',
};

export const PREF_LABEL: Record<string, string> = {
  anyone: 'Anyone',
  male: 'Male only',
  female: 'Female only',
};

type TabKey = 'home' | 'solo' | 'vocab' | 'profile';

export function NavIcon({ name, color }: { name: TabKey; color: string }) {
  if (name === 'home') {
    return (
      <View style={{ width: 18, height: 18, alignItems: 'center', justifyContent: 'flex-end' }}>
        <View
          style={{
            width: 11,
            height: 11,
            borderTopWidth: 1.8,
            borderLeftWidth: 1.8,
            borderColor: color,
            transform: [{ rotate: '45deg' }],
            marginBottom: -5,
          }}
        />
        <View
          style={{
            width: 13,
            height: 9,
            borderLeftWidth: 1.8,
            borderRightWidth: 1.8,
            borderBottomWidth: 1.8,
            borderColor: color,
            borderBottomLeftRadius: 2,
            borderBottomRightRadius: 2,
          }}
        />
      </View>
    );
  }
  if (name === 'solo') {
    return (
      <View style={{ width: 18, height: 18, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 7, height: 10, borderRadius: 3.5, borderWidth: 1.8, borderColor: color }} />
        <View
          style={{
            width: 12,
            height: 6,
            borderBottomWidth: 1.8,
            borderLeftWidth: 1.8,
            borderRightWidth: 1.8,
            borderColor: color,
            borderBottomLeftRadius: 6,
            borderBottomRightRadius: 6,
            marginTop: -4,
          }}
        />
        <View style={{ width: 1.8, height: 3, backgroundColor: color }} />
      </View>
    );
  }
  if (name === 'vocab') {
    return (
      <View
        style={{
          width: 14,
          height: 16,
          borderRadius: 2.5,
          borderWidth: 1.8,
          borderColor: color,
          flexDirection: 'row',
          alignItems: 'stretch',
        }}
      >
        <View style={{ width: 3.5, borderRightWidth: 1.5, borderRightColor: color }} />
      </View>
    );
  }
  return (
    <View style={{ width: 18, height: 18, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
      <View style={{ width: 7, height: 7, borderRadius: 3.5, borderWidth: 1.8, borderColor: color }} />
      <View
        style={{
          width: 13,
          height: 6,
          borderTopLeftRadius: 6,
          borderTopRightRadius: 6,
          borderTopWidth: 1.8,
          borderLeftWidth: 1.8,
          borderRightWidth: 1.8,
          borderColor: color,
        }}
      />
    </View>
  );
}

export function BottomNav({
  active,
  onSelect,
}: {
  active: TabKey;
  onSelect: (tab: TabKey) => void;
}) {
  const tabs: { key: TabKey; label: string }[] = [
    { key: 'home', label: 'Home' },
    { key: 'solo', label: 'Solo' },
    { key: 'vocab', label: 'Vocab' },
    { key: 'profile', label: 'Profile' },
  ];

  return (
    <View
      style={{
        flexDirection: 'row',
        height: 64,
        backgroundColor: C.surface,
        borderTopWidth: 1,
        borderTopColor: C.border,
      }}
    >
      {tabs.map((t) => {
        const isActive = active === t.key;
        const color = isActive ? C.primary : C.muted;
        return (
          <TouchableOpacity
            key={t.key}
            onPress={() => !isActive && onSelect(t.key)}
            activeOpacity={0.7}
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
            }}
          >
            <NavIcon name={t.key} color={color} />
            <Text style={{ fontSize: 11, fontWeight: '600', color }}>{t.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
