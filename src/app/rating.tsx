import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { API_BASE, getUser } from '../config';
import { Button, C, Pill, S } from '../ui';

const TAGS = ['Fluent', 'Respectful', 'Supportive'];

export default function RatingScreen() {
  const router = useRouter();
  const user = getUser();
  const { callId, partnerId, partnerName, durationSec } = useLocalSearchParams<{
    callId: string;
    partnerId: string;
    partnerName: string;
    durationSec: string;
  }>();

  const [score, setScore] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>(['Fluent']);
  const [submitting, setSubmitting] = useState(false);

  const secs = Number(durationSec || 0);
  const fmt = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const submitRating = async () => {
    setSubmitting(true);
    try {
      if (user) {
        await fetch(`${API_BASE}/rate_call.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            call_id: Number(callId),
            rater_id: user.id,
            rated_user_id: Number(partnerId),
            score,
            tags: selectedTags.join(', '),
          }),
        });
      }
      router.replace('/home');
    } catch {
      Alert.alert('Error', 'Could not submit feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  const reportPartner = () => {
    Alert.alert(
      'Report & block user?',
      'This will report the user and prevent future matches.',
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
                  block_only: false,
                }),
              }).catch(() => {});
            }
            router.replace('/home');
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={S.screen} contentContainerStyle={[S.content, { flexGrow: 1, justifyContent: 'center' }]}>
      <View style={{ alignItems: 'center', marginBottom: 18 }}>
        <View
          style={{
            width: 52,
            height: 52,
            borderRadius: 26,
            backgroundColor: C.successTint,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 12,
          }}
        >
          <Text style={{ fontSize: 22, fontWeight: '700', color: C.success }}>✓</Text>
        </View>
        <Text style={S.h1}>Session Completed</Text>
        <Text style={[S.sub, { marginTop: 4 }]}>
          Duration: {fmt} with {partnerName || 'Partner'}
        </Text>
      </View>

      <View style={S.card}>
        <Text style={[S.h2, { textAlign: 'center', marginBottom: 4 }]}>Rate your conversation partner</Text>

        <View style={[S.row, { justifyContent: 'center', gap: 10, marginVertical: 14 }]}>
          {[1, 2, 3, 4, 5].map((n) => (
            <TouchableOpacity key={n} onPress={() => setScore(n)} activeOpacity={0.7}>
              <Text style={{ fontSize: 32, color: n <= score ? '#F59E0B' : '#CBD5E1' }}>★</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[S.pills, { justifyContent: 'center', marginBottom: 18 }]}>
          {TAGS.map((tag) => (
            <Pill key={tag} label={tag} selected={selectedTags.includes(tag)} onPress={() => toggleTag(tag)} />
          ))}
        </View>

        <Button title="Submit Feedback" onPress={submitRating} loading={submitting} />
      </View>

      <TouchableOpacity onPress={reportPartner} style={{ alignItems: 'center', paddingVertical: 10 }}>
        <Text style={{ color: C.danger, fontSize: 12, fontWeight: '600' }}>Report or Block Partner</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.replace('/home')} style={{ alignItems: 'center', paddingVertical: 6 }}>
        <Text style={{ color: C.muted, fontSize: 12, fontWeight: '600' }}>Skip</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
