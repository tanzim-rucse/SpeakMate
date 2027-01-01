import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Image, PermissionsAndroid, Platform, Text, TouchableOpacity, View } from 'react-native';
import { ChannelProfileType, ClientRoleType, createAgoraRtcEngine } from 'react-native-agora';
import { AGORA_APP_ID, API_BASE, CUE_CARDS, getUser } from '../config';
import { Button, C, S } from '../ui';

export default function CallScreen() {
  const router = useRouter();
  const user = getUser();
  const { roomId, callId, partnerId, partnerName, partnerAvatar, agoraToken } = useLocalSearchParams<{
    roomId: string;
    callId: string;
    partnerId: string;
    partnerName: string;
    partnerAvatar: string;
    agoraToken: string;
  }>();

  const engineRef = useRef<any>(null);
  const [connected, setConnected] = useState(false);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const [cardIdx, setCardIdx] = useState(() => Math.floor(Math.random() * CUE_CARDS.length));
  const cueCard = useMemo(() => CUE_CARDS[cardIdx], [cardIdx]);

  const initials = (partnerName || 'SP')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    const startCall = async () => {
      if (Platform.OS === 'android') {
        await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
      }
      const engine = createAgoraRtcEngine();
      engine.initialize({ appId: AGORA_APP_ID });
      engine.enableAudio();
      engine.setEnableSpeakerphone(true);

      engine.registerEventHandler({
        onJoinChannelSuccess: () => setConnected(true),
        onUserOffline: () => {
          Alert.alert('Session ended', `${partnerName || 'Partner'} left the call.`);
          handleEndCall();
        },
      });

      engine.joinChannel(agoraToken || '', String(roomId), 0, {
        channelProfile: ChannelProfileType.ChannelProfileCommunication,
        clientRoleType: ClientRoleType.ClientRoleBroadcaster,
      });
      engineRef.current = engine;
    };

    startCall();
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => {
      clearInterval(timer);
      engineRef.current?.leaveChannel();
      engineRef.current?.release();
    };
  }, []);

  const toggleMute = () => {
    const next = !muted;
    engineRef.current?.muteLocalAudioStream(next);
    setMuted(next);
  };

  const toggleSpeaker = () => {
    const next = !speaker;
    engineRef.current?.setEnableSpeakerphone(next);
    setSpeaker(next);
  };

  const handleEndCall = async (skipRating = false) => {
    engineRef.current?.leaveChannel();
    if (user) {
      await fetch(`${API_BASE}/end_call.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, call_id: Number(callId), duration_sec: seconds }),
      }).catch(() => {});
    }
    if (skipRating) {
      router.replace('/home');
    } else {
      router.replace({
        pathname: '/rating',
        params: {
          callId: String(callId || ''),
          partnerId: String(partnerId || ''),
          partnerName: partnerName || 'Partner',
          durationSec: String(seconds),
        },
      });
    }
  };

  const handleReportBlock = (blockOnly: boolean) => {
    Alert.alert(
      blockOnly ? 'Block user?' : 'Report & block user?',
      blockOnly
        ? 'You will never be matched with this user again.'
        : 'This will report the user and block future matches.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          style: 'destructive',
          onPress: async () => {
            if (user) {
              await fetch(`${API_BASE}/report_block.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  reporter_id: user.id,
                  reported_id: Number(partnerId),
                  call_id: Number(callId),
                  block_only: blockOnly,
                }),
              }).catch(() => {});
            }
            handleEndCall(true);
          },
        },
      ]
    );
  };

  const fmt = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <View style={{ flex: 1, backgroundColor: C.dark, padding: 20, paddingTop: 56, justifyContent: 'space-between' }}>
      {/* Top Bar */}
      <View>
        <View style={[S.row, { justifyContent: 'space-between' }]}>
          <View
            style={{
              backgroundColor: 'rgba(16, 185, 129, 0.14)',
              paddingVertical: 5,
              paddingHorizontal: 10,
              borderRadius: 20,
            }}
          >
            <Text style={{ fontSize: 11, fontWeight: '600', color: '#34D399' }}>
              {connected ? 'Agora Audio • Live' : 'Connecting...'}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => handleReportBlock(false)}
            style={{
              backgroundColor: 'rgba(220, 38, 38, 0.14)',
              borderWidth: 1,
              borderColor: 'rgba(220, 38, 38, 0.3)',
              paddingVertical: 5,
              paddingHorizontal: 10,
              borderRadius: 8,
            }}
          >
            <Text style={{ fontSize: 11, fontWeight: '600', color: '#FCA5A5' }}>Report</Text>
          </TouchableOpacity>
        </View>

        {/* Caller Identity */}
        <View style={{ alignItems: 'center', marginVertical: 24 }}>
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 36,
              backgroundColor: C.darkCard,
              borderWidth: 2,
              borderColor: C.darkBorder,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 12,
              overflow: 'hidden',
            }}
          >
            {partnerAvatar ? (
              <Image
                source={{ uri: `${API_BASE}${partnerAvatar}` }}
                style={{ width: 72, height: 72 }}
              />
            ) : (
              <Text style={{ color: '#E2E8F0', fontSize: 22, fontWeight: '700' }}>{initials}</Text>
            )}
          </View>
          <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700' }}>{partnerName || 'Speaking Partner'}</Text>
          <Text style={{ color: '#34D399', fontSize: 18, fontWeight: '600', marginTop: 6, fontVariant: ['tabular-nums'] }}>
            {fmt(seconds)}
          </Text>
        </View>

        {/* Active Cue Card */}
        <View
          style={{
            backgroundColor: C.darkCard,
            borderWidth: 1,
            borderColor: C.darkBorder,
            borderRadius: 12,
            padding: 16,
          }}
        >
          <View style={[S.row, { justifyContent: 'space-between', marginBottom: 8 }]}>
            <Text style={{ fontSize: 11, fontWeight: '700', color: '#93C5FD', letterSpacing: 0.5 }}>
              ACTIVE CUE CARD
            </Text>
            <TouchableOpacity
              onPress={() => setCardIdx((cardIdx + 1) % CUE_CARDS.length)}
              style={{ backgroundColor: C.darkBorder, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 6 }}
            >
              <Text style={{ color: '#F8FAFC', fontSize: 11, fontWeight: '600' }}>Next</Text>
            </TouchableOpacity>
          </View>

          <Text style={{ color: '#fff', fontSize: 15, fontWeight: '600', marginBottom: 8 }}>{cueCard.topic}</Text>
          {cueCard.prompts.map((p, i) => (
            <Text key={i} style={{ color: '#CBD5E1', fontSize: 13, lineHeight: 20 }}>
              • {p}
            </Text>
          ))}
        </View>
      </View>

      {/* Bottom Controls (matches prototype circular bar) */}
      <View style={{ gap: 12, paddingBottom: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center' }}>
          <TouchableOpacity
            onPress={toggleMute}
            style={{
              width: 64,
              height: 52,
              borderRadius: 26,
              borderWidth: 1,
              borderColor: muted ? '#F8FAFC' : C.darkBorder,
              backgroundColor: muted ? '#F8FAFC' : C.darkCard,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '600', color: muted ? C.dark : '#F8FAFC' }}>
              {muted ? 'Muted' : 'Mute'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleEndCall(false)}
            style={{
              width: 72,
              height: 60,
              borderRadius: 30,
              backgroundColor: C.danger,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#fff' }}>End</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={toggleSpeaker}
            style={{
              width: 64,
              height: 52,
              borderRadius: 26,
              borderWidth: 1,
              borderColor: speaker ? '#F8FAFC' : C.darkBorder,
              backgroundColor: speaker ? '#F8FAFC' : C.darkCard,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '600', color: speaker ? C.dark : '#F8FAFC' }}>
              {speaker ? 'Spkr' : 'Ear'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => handleReportBlock(true)} style={{ alignItems: 'center', paddingVertical: 6 }}>
          <Text style={{ color: C.muted, fontSize: 12, fontWeight: '600' }}>Block this partner</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
