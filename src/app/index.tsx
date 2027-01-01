import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { API_BASE, setUser } from '../config';
import { Button, C, LEVEL_LABEL, PREF_LABEL, Pill, S } from '../ui';

export default function AuthScreen() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [level, setLevel] = useState<'beginner' | 'intermediate' | 'ielts'>('beginner');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [genderPref, setGenderPref] = useState<'anyone' | 'male' | 'female'>('anyone');

  const handleSubmit = async () => {
    if (!email.trim() || !password || (isRegister && !name.trim())) {
      Alert.alert('Missing info', 'Please fill in all required fields.');
      return;
    }
    setLoading(true);
    try {
      const endpoint = isRegister ? '/register.php' : '/login.php';
      const body = isRegister
        ? { name, email, password, level, gender, gender_pref: genderPref }
        : { email, password };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        Alert.alert('Error', data.error || 'Authentication failed');
        return;
      }
      setUser(data.user);
      router.replace('/home');
    } catch {
      Alert.alert('Connection error', `Cannot reach ${API_BASE}. Check Wi-Fi and the PHP server.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={S.screen} contentContainerStyle={[S.content, { flexGrow: 1, justifyContent: 'center' }]}>
      <View
        style={{
          width: 48,
          height: 48,
          borderRadius: 12,
          backgroundColor: C.primary,
          alignItems: 'center',
          justifyContent: 'center',
          alignSelf: 'center',
          marginBottom: 12,
        }}
      >
        <Text style={{ color: '#fff', fontSize: 22, fontWeight: '700' }}>S</Text>
      </View>
      <Text style={[S.h1, { textAlign: 'center' }]}>SpeakMate</Text>
      <Text style={[S.sub, { textAlign: 'center', marginBottom: 20 }]}>
        Practice English speaking with real people
      </Text>

      <View style={S.card}>
        <Text style={S.h2}>{isRegister ? 'Create account' : 'Sign in'}</Text>

        {isRegister && (
          <>
            <Text style={[S.label, { marginTop: 0 }]}>Full name</Text>
            <TextInput style={S.input} placeholder="Your name" value={name} onChangeText={setName} />
          </>
        )}

        <Text style={[S.label, !isRegister && { marginTop: 0 }]}>Email</Text>
        <TextInput
          style={S.input}
          placeholder="you@example.com"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={S.label}>Password</Text>
        <TextInput
          style={S.input}
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {isRegister && (
          <>
            <Text style={S.label}>Proficiency level</Text>
            <View style={S.pills}>
              {(['beginner', 'intermediate', 'ielts'] as const).map((l) => (
                <Pill key={l} label={LEVEL_LABEL[l]} selected={level === l} onPress={() => setLevel(l)} />
              ))}
            </View>

            <Text style={S.label}>Your gender</Text>
            <View style={S.pills}>
              {(['male', 'female'] as const).map((g) => (
                <Pill
                  key={g}
                  label={g === 'male' ? 'Male' : 'Female'}
                  selected={gender === g}
                  onPress={() => setGender(g)}
                />
              ))}
            </View>

            <Text style={S.label}>Partner preference</Text>
            <View style={S.pills}>
              {(['anyone', 'male', 'female'] as const).map((p) => (
                <Pill key={p} label={PREF_LABEL[p]} selected={genderPref === p} onPress={() => setGenderPref(p)} />
              ))}
            </View>
          </>
        )}

        <Button
          title={isRegister ? 'Create account' : 'Sign in'}
          onPress={handleSubmit}
          loading={loading}
          style={{ marginTop: 18 }}
        />

        <TouchableOpacity onPress={() => setIsRegister(!isRegister)} style={{ alignItems: 'center', paddingTop: 14 }}>
          <Text style={{ color: C.primary, fontWeight: '600', fontSize: 13 }}>
            {isRegister ? 'Already have an account? Sign in' : "Don't have an account? Create one"}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={[S.caption, { textAlign: 'center' }]}>In-app audio only. Phone numbers are never shared.</Text>
    </ScrollView>
  );
}
