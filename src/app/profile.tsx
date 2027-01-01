import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, Switch, Text, TouchableOpacity, View } from 'react-native';
import { API_BASE, getUser, setUser } from '../config';
import { BottomNav, Button, C, LEVEL_LABEL, PREF_LABEL, S } from '../ui';

const REMINDER_KEY = 'daily_reminder_enabled';

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setLocalUser] = useState(getUser());
  const [uploading, setUploading] = useState(false);
  const [reminderOn, setReminderOn] = useState(false);

  useEffect(() => {
    if (!user) router.replace('/');
    AsyncStorage.getItem(REMINDER_KEY).then((val) => {
      if (val === 'true') setReminderOn(true);
    });
  }, []);

  if (!user) return null;

  const initials = user.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const pickAndUpload = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Photo library access is required to set a profile picture.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.4,
      base64: true,
    });

    if (result.canceled || !result.assets[0]?.base64) return;

    const asset = result.assets[0];
    setUploading(true);
    try {
      const res = await fetch(`${API_BASE}/upload_avatar.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          image_base64: asset.base64,
        }),
      });
      const text = await res.text();
      let data: any = {};
      try {
        data = JSON.parse(text);
      } catch {
        Alert.alert('Server error', text.slice(0, 140) || 'Invalid server response');
        return;
      }
      if (!res.ok || data.error) {
        Alert.alert('Upload failed', data.error || 'Could not update profile picture.');
        return;
      }
      const updated = { ...user, avatar_url: data.avatar_url };
      setUser(updated);
      setLocalUser(updated);
    } catch (e: any) {
      Alert.alert('Connection error', e?.message || `Could not reach ${API_BASE}`);
    } finally {
      setUploading(false);
    }
  };

  const toggleReminder = async (next: boolean) => {
    if (next) {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please allow notifications to enable daily practice reminders.');
        return;
      }
      await Notifications.cancelAllScheduledNotificationsAsync();
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Time to practice English!',
          body: 'Spend 5 minutes on SpeakMate today — call a partner or try Solo Practice.',
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: 20,
          minute: 0,
        },
      });
      await AsyncStorage.setItem(REMINDER_KEY, 'true');
      setReminderOn(true);
    } else {
      await Notifications.cancelAllScheduledNotificationsAsync();
      await AsyncStorage.setItem(REMINDER_KEY, 'false');
      setReminderOn(false);
    }
  };

  const logout = () => {
    setUser(null);
    router.replace('/');
  };

  return (
    <View style={S.screen}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={S.content}>
        <View style={{ alignItems: 'center', marginTop: 8, marginBottom: 20 }}>
          <TouchableOpacity
            onPress={pickAndUpload}
            disabled={uploading}
            activeOpacity={0.8}
            style={{
              width: 76,
              height: 76,
              borderRadius: 38,
              backgroundColor: C.primaryTint,
              borderWidth: 1.5,
              borderColor: '#BFDBFE',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 8,
              overflow: 'hidden',
            }}
          >
            {uploading ? (
              <ActivityIndicator color={C.primary} />
            ) : user.avatar_url ? (
              <Image
                source={{ uri: `${API_BASE}${user.avatar_url}` }}
                style={{ width: 76, height: 76 }}
              />
            ) : (
              <Text style={{ fontSize: 22, fontWeight: '700', color: C.primary }}>{initials}</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={pickAndUpload} disabled={uploading} style={{ marginBottom: 10 }}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: C.primary }}>
              {uploading ? 'Uploading...' : 'Change photo'}
            </Text>
          </TouchableOpacity>

          <Text style={[S.h1, { fontSize: 19 }]}>{user.name}</Text>
          <Text style={[S.sub, { marginTop: 2 }]}>{user.email}</Text>
        </View>

        <View style={S.card}>
          <Row label="Proficiency Level" value={LEVEL_LABEL[user.level]} valueColor={C.primary} />
          <Row label="Gender" value={user.gender === 'male' ? 'Male' : 'Female'} />
          <Row label="Partner Preference" value={PREF_LABEL[user.gender_pref]} />
          <View style={[S.row, { justifyContent: 'space-between', paddingVertical: 10 }]}>
            <View>
              <Text style={S.sub}>Daily Practice Reminder</Text>
              <Text style={{ fontSize: 11, color: C.muted }}>Every day at 8:00 PM</Text>
            </View>
            <Switch
              value={reminderOn}
              onValueChange={toggleReminder}
              trackColor={{ false: '#CBD5E1', true: '#93C5FD' }}
              thumbColor={reminderOn ? C.primary : '#F8FAFC'}
            />
          </View>
        </View>

        <Button
          title="Sign Out"
          variant="outline"
          textColor={C.danger}
          style={{ borderColor: '#FECACA', marginTop: 8 }}
          onPress={logout}
        />
      </ScrollView>

      <BottomNav active="profile" onSelect={(tab) => router.replace(`/${tab}`)} />
    </View>
  );
}

function Row({
  label,
  value,
  valueColor = C.text,
  last = false,
}: {
  label: string;
  value: string;
  valueColor?: string;
  last?: boolean;
}) {
  return (
    <View
      style={[
        S.row,
        {
          justifyContent: 'space-between',
          paddingVertical: 12,
          borderBottomWidth: last ? 0 : 1,
          borderBottomColor: C.border,
        },
      ]}
    >
      <Text style={S.sub}>{label}</Text>
      <Text style={{ fontSize: 13, fontWeight: '600', color: valueColor }}>{value}</Text>
    </View>
  );
}
