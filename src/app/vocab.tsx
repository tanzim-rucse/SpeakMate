import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import { VOCABULARY } from '../config';
import { Badge, BottomNav, C, Pill, S } from '../ui';

const KEY = 'bookmarked_words';

export default function VocabScreen() {
  const router = useRouter();
  const [saved, setSaved] = useState<string[]>([]);
  const [onlySaved, setOnlySaved] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => v && setSaved(JSON.parse(v)));
  }, []);

  const toggleSave = async (word: string) => {
    const next = saved.includes(word) ? saved.filter((w) => w !== word) : [...saved, word];
    setSaved(next);
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
  };

  const list = onlySaved ? VOCABULARY.filter((v) => saved.includes(v.word)) : VOCABULARY;

  return (
    <View style={S.screen}>
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 56 }}>
        <View style={[S.row, { justifyContent: 'space-between', marginBottom: 4 }]}>
          <Text style={S.h1}>Vocabulary</Text>
          <Badge text="Offline Ready" tone="green" />
        </View>
        <Text style={[S.sub, { marginBottom: 14 }]}>
          Tap Listen to hear offline Text-to-Speech pronunciation.
        </Text>

        <View style={[S.pills, { marginBottom: 14 }]}>
          <Pill label="All Words" selected={!onlySaved} onPress={() => setOnlySaved(false)} />
          <Pill label={`Saved (${saved.length})`} selected={onlySaved} onPress={() => setOnlySaved(true)} />
        </View>

        <FlatList
          data={list}
          keyExtractor={(i) => i.word}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={
            <View style={S.card}>
              <Text style={S.sub}>No bookmarked words yet. Tap Save on any word to keep it here offline.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const isSaved = saved.includes(item.word);
            return (
              <View style={S.card}>
                <View style={[S.row, { justifyContent: 'space-between', alignItems: 'flex-start' }]}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={{ fontSize: 16, fontWeight: '700', color: C.text }}>{item.word}</Text>
                    <Text style={[S.sub, { marginTop: 3 }]}>{item.meaning}</Text>
                  </View>

                  <View style={[S.row, { gap: 6 }]}>
                    <TouchableOpacity
                      onPress={() => Speech.speak(item.word, { language: 'en-US', rate: 0.9 })}
                      style={{
                        backgroundColor: C.primaryTint,
                        paddingHorizontal: 10,
                        paddingVertical: 7,
                        borderRadius: 8,
                      }}
                    >
                      <Text style={{ color: C.primary, fontSize: 12, fontWeight: '600' }}>Listen</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => toggleSave(item.word)}
                      style={{
                        backgroundColor: isSaved ? C.primaryTint : '#F1F5F9',
                        paddingHorizontal: 10,
                        paddingVertical: 7,
                        borderRadius: 8,
                      }}
                    >
                      <Text style={{ color: isSaved ? C.primary : C.textSec, fontSize: 12, fontWeight: '600' }}>
                        {isSaved ? 'Saved' : 'Save'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <TouchableOpacity
                  onPress={() => Speech.speak(item.example, { language: 'en-US', rate: 0.92 })}
                  style={{
                    marginTop: 10,
                    backgroundColor: C.bg,
                    paddingHorizontal: 10,
                    paddingVertical: 8,
                    borderRadius: 6,
                    borderLeftWidth: 2,
                    borderLeftColor: C.border,
                  }}
                >
                  <Text style={{ fontSize: 12, color: C.textSec }}>“{item.example}”</Text>
                </TouchableOpacity>
              </View>
            );
          }}
        />
      </View>

      <BottomNav active="vocab" onSelect={(tab) => router.replace(`/${tab}`)} />
    </View>
  );
}
