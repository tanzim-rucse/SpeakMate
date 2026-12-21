import { useEffect, useRef, useState } from 'react';
import { Button, PermissionsAndroid, Platform, StyleSheet, Text, View } from 'react-native';
import { ChannelProfileType, ClientRoleType, createAgoraRtcEngine } from 'react-native-agora';

const APP_ID = 'YOUR_AGORA_APP_ID'; // <-- এখানে তোমার App ID বসাও
const CHANNEL_NAME = 'speakmate_test_room';

export default function App() {
  const engineRef = useRef(null);
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    const setup = async () => {
      if (Platform.OS === 'android') {
        await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
      }
      const engine = createAgoraRtcEngine();
      engine.initialize({ appId: APP_ID });
      engine.enableAudio();
      engine.registerEventHandler({
        onJoinChannelSuccess: () => setJoined(true),
        onLeaveChannel: () => setJoined(false),
      });
      engineRef.current = engine;
    };
    setup();
    return () => engineRef.current?.release();
  }, []);

  const joinCall = () => {
    engineRef.current?.joinChannel('', CHANNEL_NAME, 0, {
      channelProfile: ChannelProfileType.ChannelProfileCommunication,
      clientRoleType: ClientRoleType.ClientRoleBroadcaster,
    });
  };

  const leaveCall = () => {
    engineRef.current?.leaveChannel();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>SpeakMate Voice Test</Text>
      <Text style={styles.status}>{joined ? '🟢 Connected!' : '⚪ Not Connected'}</Text>
      <Button
        title={joined ? 'End Call' : 'Join Test Call'}
        onPress={joined ? leaveCall : joinCall}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
  title: { fontSize: 22, fontWeight: 'bold' },
  status: { fontSize: 16 },
});