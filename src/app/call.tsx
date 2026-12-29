import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, PermissionsAndroid, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ChannelProfileType, ClientRoleType, createAgoraRtcEngine } from 'react-native-agora';
import { AGORA_APP_ID, API_BASE, CUE_CARDS, getUser } from '../config';

export default function CallScreen() {
    const router = useRouter();
    const user = getUser();
    const { roomId, callId, partnerId, partnerName, agoraToken } = useLocalSearchParams<{
        roomId: string;
        callId: string;
        partnerId: string;
        partnerName: string;
        agoraToken: string;
    }>();

    const engineRef = useRef<any>(null);
    const [connected, setConnected] = useState(false);
    const [muted, setMuted] = useState(false);
    const [seconds, setSeconds] = useState(0);
    const [cardIdx, setCardIdx] = useState(() => Math.floor(Math.random() * CUE_CARDS.length));
    const cueCard = useMemo(() => CUE_CARDS[cardIdx], [cardIdx]);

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
                    Alert.alert('Call Ended', `${partnerName || 'Partner'} left the call.`);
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

    const handleEndCall = async () => {
        engineRef.current?.leaveChannel();
        if (user) {
            await fetch(`${API_BASE}/end_call.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: user.id, call_id: Number(callId), duration_sec: seconds }),
            }).catch(() => { });
        }
        router.replace('/home');
    };

    const handleReportBlock = (blockOnly: boolean) => {
        Alert.alert(
            blockOnly ? 'Block User?' : 'Report & Block?',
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
                            }).catch(() => { });
                        }
                        handleEndCall();
                    },
                },
            ]
        );
    };

    const fmt = (s: number) =>
        `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

    return (
        <View style={styles.container}>
            <Text style={styles.status}>{connected ? '🟢 Live Voice Call' : '🟡 Connecting...'}</Text>
            <Text style={styles.partner}>{partnerName || 'Speaking Partner'}</Text>
            <Text style={styles.timer}>{fmt(seconds)}</Text>

            <View style={styles.cueBox}>
                <Text style={styles.cueLabel}>IELTS CUE CARD</Text>
                <Text style={styles.cueTopic}>{cueCard.topic}</Text>
                {cueCard.prompts.map((p, i) => (
                    <Text key={i} style={styles.cuePrompt}>• {p}</Text>
                ))}
                <TouchableOpacity onPress={() => setCardIdx((cardIdx + 1) % CUE_CARDS.length)}>
                    <Text style={styles.nextTopic}>Next Topic →</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.controls}>
                <TouchableOpacity style={styles.ctrlBtn} onPress={toggleMute}>
                    <Text style={styles.ctrlText}>{muted ? '🔇 Unmute' : '🎙️ Mute'}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.endBtn} onPress={handleEndCall}>
                    <Text style={styles.endText}>End Call</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.safetyRow}>
                <TouchableOpacity onPress={() => handleReportBlock(true)}>
                    <Text style={styles.safetyText}>Block User</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleReportBlock(false)}>
                    <Text style={[styles.safetyText, { color: '#F87171' }]}>Report Abuse</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0F172A', padding: 24, paddingTop: 64, alignItems: 'center' },
    status: { fontSize: 13, color: '#5EEAD4', fontWeight: '700' },
    partner: { fontSize: 26, color: '#fff', fontWeight: '800', marginTop: 8 },
    timer: { fontSize: 18, color: '#94A3B8', marginTop: 4, marginBottom: 28 },
    cueBox: { width: '100%', backgroundColor: '#1E293B', borderRadius: 16, padding: 20, gap: 8 },
    cueLabel: { fontSize: 11, color: '#93C5FD', fontWeight: '800' },
    cueTopic: { fontSize: 18, color: '#fff', fontWeight: '700', marginBottom: 4 },
    cuePrompt: { fontSize: 14, color: '#CBD5E1' },
    nextTopic: { color: '#5EEAD4', fontWeight: '700', marginTop: 8 },
    controls: { flexDirection: 'row', gap: 16, marginTop: 36 },
    ctrlBtn: { backgroundColor: '#1E293B', paddingVertical: 15, paddingHorizontal: 24, borderRadius: 14 },
    ctrlText: { color: '#fff', fontSize: 15, fontWeight: '700' },
    endBtn: { backgroundColor: '#DC2626', paddingVertical: 15, paddingHorizontal: 28, borderRadius: 14 },
    endText: { color: '#fff', fontSize: 15, fontWeight: '700' },
    safetyRow: { flexDirection: 'row', gap: 28, marginTop: 28 },
    safetyText: { color: '#94A3B8', fontSize: 13, fontWeight: '600' },
});