import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { API_BASE, setUser } from '../config';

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
      Alert.alert('Missing Info', 'Please fill in all required fields.');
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
    } catch (e: any) {
      Alert.alert('Connection Error', `Cannot reach ${API_BASE}. Check Wi-Fi & PHP server.`);
    } finally {
      setLoading(false);
    }
  };

  const Chip = ({ label, active, onPress }: any) => (
    <TouchableOpacity onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.logo}>SpeakMate</Text>
      <Text style={styles.subtitle}>Practice English Speaking with Real People</Text>

      <View style={styles.card}>
        <Text style={styles.heading}>{isRegister ? 'Create Account' : 'Welcome Back'}</Text>

        {isRegister && (
          <TextInput style={styles.input} placeholder="Full Name" value={name} onChangeText={setName} />
        )}
        <TextInput
          style={styles.input}
          placeholder="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {isRegister && (
          <>
            <Text style={styles.label}>Speaking Level</Text>
            <View style={styles.row}>
              {(['beginner', 'intermediate', 'ielts'] as const).map((l) => (
                <Chip key={l} label={l.toUpperCase()} active={level === l} onPress={() => setLevel(l)} />
              ))}
            </View>

            <Text style={styles.label}>Your Gender</Text>
            <View style={styles.row}>
              {(['male', 'female'] as const).map((g) => (
                <Chip key={g} label={g.toUpperCase()} active={gender === g} onPress={() => setGender(g)} />
              ))}
            </View>

            <Text style={styles.label}>Partner Preference (Safety Filter)</Text>
            <View style={styles.row}>
              {(['anyone', 'male', 'female'] as const).map((p) => (
                <Chip key={p} label={p.toUpperCase()} active={genderPref === p} onPress={() => setGenderPref(p)} />
              ))}
            </View>
          </>
        )}

        <TouchableOpacity style={styles.btn} onPress={handleSubmit} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>{isRegister ? 'Sign Up' : 'Login'}</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setIsRegister(!isRegister)} style={styles.switchBtn}>
          <Text style={styles.switchText}>
            {isRegister ? 'Already have an account? Login' : "Don't have an account? Sign Up"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 20, backgroundColor: '#0F172A' },
  logo: { fontSize: 34, fontWeight: '800', color: '#5EEAD4', textAlign: 'center' },
  subtitle: { fontSize: 13, color: '#94A3B8', textAlign: 'center', marginBottom: 24 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 20, gap: 12 },
  heading: { fontSize: 20, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
  },
  label: { fontSize: 12, fontWeight: '700', color: '#475569', marginTop: 4 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 20, backgroundColor: '#F1F5F9' },
  chipActive: { backgroundColor: '#2563EB' },
  chipText: { fontSize: 12, fontWeight: '600', color: '#334155' },
  chipTextActive: { color: '#fff' },
  btn: { backgroundColor: '#2563EB', borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  switchBtn: { alignItems: 'center', paddingVertical: 8 },
  switchText: { color: '#2563EB', fontWeight: '600', fontSize: 13 },
});