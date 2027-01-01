import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioPlayer,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { CUE_CARDS } from '../config';
import { Badge, BottomNav, Button, C, S } from '../ui';

const SPEAK_TIME = 120;

export default function SoloScreen() {
  const router = useRouter();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recState = useAudioRecorderState(recorder);
  const player = useAudioPlayer(null);

  const [cardIdx, setCardIdx] = useState(() => Math.floor(Math.random() * CUE_CARDS.length));
  const [timeLeft, setTimeLeft] = useState(SPEAK_TIME);
  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef<any>(null);
  const card = CUE_CARDS[cardIdx];

  useEffect(() => {
    (async () => {
      const perm = await AudioModule.requestRecordingPermissionsAsync();
      if (!perm.granted) Alert.alert('Permission needed', 'Microphone access is required.');
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    })();
    return () => clearInterval(timerRef.current);
  }, []);

  const startRecording = async () => {
    setRecordingUri(null);
    setTimeLeft(SPEAK_TIME);
    await recorder.prepareToRecordAsync();
    recorder.record();
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          stopRecording();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const stopRecording = async () => {
    clearInterval(timerRef.current);
    await recorder.stop();
    setRecordingUri(recorder.uri);
  };

  const playRecording = () => {
    if (!recordingUri) return;
    setPlaying(true);
    player.replace({ uri: recordingUri });
    player.play();
    setTimeout(() => setPlaying(false), 3000);
  };

  const fmt = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <View style={S.screen}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={S.content}>
        <View style={[S.row, { justifyContent: 'space-between', marginBottom: 4 }]}>
          <Text style={S.h1}>Solo Practice</Text>
          <Badge text="Offline Ready" tone="green" />
        </View>
        <Text style={[S.sub, { marginBottom: 16 }]}>
          Practice IELTS speaking independently with local audio recording.
        </Text>

        <View style={[S.card, { borderLeftWidth: 3, borderLeftColor: C.primary }]}>
          <View style={[S.row, { justifyContent: 'space-between', marginBottom: 10 }]}>
            <Badge text="IELTS Part 2" tone="blue" />
            <Text style={{ fontWeight: '700', color: C.primary, fontSize: 15, fontVariant: ['tabular-nums'] }}>
              {fmt(timeLeft)}
            </Text>
          </View>

          <Text style={[S.h2, { marginBottom: 8 }]}>{card.topic}</Text>
          {card.prompts.map((p, i) => (
            <Text key={i} style={[S.sub, { marginBottom: 4 }]}>
              • {p}
            </Text>
          ))}

          {!recState.isRecording && (
            <Button
              title="Next Cue Card"
              variant="secondary"
              onPress={() => setCardIdx((cardIdx + 1) % CUE_CARDS.length)}
              style={{ marginTop: 12, paddingVertical: 10 }}
            />
          )}
        </View>

        <View style={[S.card, { alignItems: 'center' }]}>
          <Text style={[S.sub, { fontWeight: '600', marginBottom: 14, textAlign: 'center' }]}>
            {recState.isRecording
              ? 'Recording audio locally...'
              : recordingUri
                ? 'Saved locally to device storage'
                : 'Record a 2-minute response for self-review'}
          </Text>

          {recState.isRecording ? (
            <Button title="Stop Recording" variant="danger" onPress={stopRecording} style={{ alignSelf: 'stretch' }} />
          ) : (
            <Button
              title={recordingUri ? 'Record Again' : 'Start Recording'}
              onPress={startRecording}
              style={{ alignSelf: 'stretch' }}
            />
          )}

          {recordingUri && !recState.isRecording && (
            <View
              style={[
                S.row,
                {
                  justifyContent: 'space-between',
                  alignSelf: 'stretch',
                  marginTop: 12,
                  backgroundColor: C.bg,
                  borderWidth: 1,
                  borderColor: C.border,
                  borderRadius: 8,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                },
              ]}
            >
              <Text style={{ fontSize: 12, fontWeight: '600', color: C.text }}>solo_recording.m4a</Text>
              <TouchableOpacity
                onPress={playRecording}
                style={{
                  backgroundColor: C.text,
                  paddingHorizontal: 14,
                  paddingVertical: 6,
                  borderRadius: 6,
                }}
              >
                <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>{playing ? 'Playing...' : 'Play'}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>

      <BottomNav active="solo" onSelect={(tab) => router.replace(`/${tab}`)} />
    </View>
  );
}
