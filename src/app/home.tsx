import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { API_BASE, getUser, setUser } from '../config';
import { Badge, BottomNav, Button, C, LEVEL_LABEL, NavIcon, PREF_LABEL, PulseRing, S } from '../ui';

export default function HomeScreen() {
  const router = useRouter();
  const user = getUser();
  const [searching, setSearching] = useState(false);
  const pollRef = useRef<any>(null);

  useEffect(() => {
    if (!user) router.replace('/');
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const goToCall = (data: any) => {
    if (pollRef.current) clearInterval(pollRef.current);
    setSearching(false);
    router.push({
      pathname: '/call',
      params: {
        roomId: data.room_id,
        callId: String(data.call_id),
        partnerId: String(data.partner_id),
        partnerName: data.partner_name,
        partnerAvatar: data.partner_avatar || '',
        agoraToken: data.agora_token || '',
      },
    });
  };

  const findPartner = async () => {
    if (!user) return;
    setSearching(true);
    try {
      const res = await fetch(`${API_BASE}/find_match.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          level: user.level,
          gender: user.gender,
          gender_pref: user.gender_pref,
        }),
      });
      const data = await res.json();
      if (data.status === 'matched') {
        goToCall(data);
        return;
      }

      // Ask the server every 2 seconds if a partner was found
      pollRef.current = setInterval(async () => {
        try {
          const cRes = await fetch(`${API_BASE}/check_match.php?user_id=${user.id}`);
          const cData = await cRes.json();
          if (cData.status === 'matched') goToCall(cData);
        } catch {}
      }, 2000);
    } catch {
      setSearching(false);
      Alert.alert('Error', 'Cannot connect to the matchmaking server.');
    }
  };

  const cancelSearch = () => {
    if (pollRef.current) clearInterval(pollRef.current);
    setSearching(false);
    if (user) {
      fetch(`${API_BASE}/end_call.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id }),
      }).catch(() => {});
    }
  };

  const logout = () => {
    cancelSearch();
    setUser(null);
    router.replace('/');
  };

  if (!user) return null;

  return (
    <View style={S.screen}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={S.content}>
        {/* Header */}
        <View style={[S.row, { justifyContent: 'space-between', alignItems: 'flex-start' }]}>
          <View>
            <Text style={S.caption}>Welcome back</Text>
            <Text style={S.h1}>{user.name}</Text>
          </View>
          <Badge text={LEVEL_LABEL[user.level]} />
        </View>

        <View style={[S.row, { gap: 8, marginTop: 10 }]}>
          <Badge text="• Online" tone="green" />
          <Badge text="Practice Ready" tone="neutral" />
        </View>

        {/* Matchmaking panel */}
        <View style={{ backgroundColor: C.dark, borderRadius: 14, padding: 18, marginTop: 16, marginBottom: 20 }}>
          <Text style={{ fontSize: 11, fontWeight: '600', color: '#93C5FD', letterSpacing: 0.6 }}>
            VOICE MATCHMAKING
          </Text>

          {searching ? (
            <View style={{ alignItems: 'center', paddingVertical: 16 }}>
              <PulseRing />
              <Text style={{ color: '#fff', fontSize: 17, fontWeight: '600', marginTop: 18 }}>
                Searching for a partner...
              </Text>
              <Text style={{ color: '#94A3B8', fontSize: 12, marginTop: 4, marginBottom: 14 }}>
                {LEVEL_LABEL[user.level]} • {PREF_LABEL[user.gender_pref]}
              </Text>
              <Text
                style={{
                  color: '#CBD5E1',
                  fontSize: 12,
                  backgroundColor: C.darkCard,
                  borderColor: C.darkBorder,
                  borderWidth: 1,
                  borderRadius: 10,
                  padding: 12,
                  marginBottom: 14,
                  overflow: 'hidden',
                }}
              >
                Keep conversations respectful. You can end the call or switch topics at any time.
              </Text>
              <Button
                title="Cancel"
                variant="outline"
                onPress={cancelSearch}
                textColor="#CBD5E1"
                style={{ backgroundColor: 'transparent', borderColor: C.darkBorder, alignSelf: 'stretch' }}
              />
            </View>
          ) : (
            <>
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600', marginTop: 6 }}>Practice with a peer</Text>
              <Text style={{ color: '#CBD5E1', fontSize: 12, marginTop: 4, marginBottom: 14 }}>
                Queue filter: {LEVEL_LABEL[user.level]} • {PREF_LABEL[user.gender_pref]}
              </Text>
              <Button title="Find Speaking Partner" onPress={findPartner} />
            </>
          )}
        </View>

        {/* Self-study tools */}
        <Text style={S.h2}>Self-study tools</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
          <Tile title="Solo Practice" desc="Cue card & recording" icon="solo" onPress={() => router.replace('/solo')} />
          <Tile title="Offline Vocab" desc="Saved words & TTS" icon="vocab" onPress={() => router.replace('/vocab')} />
        </View>
      </ScrollView>

      {!searching && <BottomNav active="home" onSelect={(tab) => router.replace(`/${tab}`)} />}
    </View>
  );
}

function Tile({
  title,
  desc,
  icon,
  onPress,
}: {
  title: string;
  desc: string;
  icon: 'solo' | 'vocab';
  onPress: () => void;
}) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={[S.card, { flex: 1, marginBottom: 0, padding: 14 }]}>
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: 8,
          backgroundColor: C.primaryTint,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 10,
        }}
      >
        <NavIcon name={icon} color={C.primary} />
      </View>
      <Text style={{ fontSize: 13, fontWeight: '600', color: C.text }}>{title}</Text>
      <Text style={{ fontSize: 11, color: C.textSec, marginTop: 2 }}>{desc}</Text>
    </TouchableOpacity>
  );
}
