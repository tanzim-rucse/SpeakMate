import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { API_BASE, getUser, setUser } from '../config';

export default function HomeScreen() {
    const router = useRouter();
    const user = getUser();
    const [searching, setSearching] = useState(false);
    const pollRef = useRef<any>(null);

    useEffect(() => {
        if (!user) {
            router.replace('/');
        }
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

            // Poll check_match.php every 2 seconds
            pollRef.current = setInterval(async () => {
                try {
                    const cRes = await fetch(`${API_BASE}/check_match.php?user_id=${user.id}`);
                    const cData = await cRes.json();
                    if (cData.status === 'matched') {
                        goToCall(cData);
                    }
                } catch { }
            }, 2000);
        } catch {
            setSearching(false);
            Alert.alert('Error', 'Cannot connect to matchmaking server.');
        }
    };

    const cancelSearch = async () => {
        if (pollRef.current) clearInterval(pollRef.current);
        setSearching(false);
        if (user) {
            fetch(`${API_BASE}/end_call.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: user.id }),
            }).catch(() => { });
        }
    };

    if (!user) return null;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Hello, {user.name}</Text>
                    <Text style={styles.meta}>
                        Level: {user.level.toUpperCase()}  •  Filter: {user.gender_pref.toUpperCase()}
                    </Text>
                </View>
                <TouchableOpacity
                    onPress={() => {
                        cancelSearch();
                        setUser(null);
                        router.replace('/');
                    }}
                >
                    <Text style={styles.logout}>Logout</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.centerCard}>
                {searching ? (
                    <>
                        <ActivityIndicator size="large" color="#0D9488" />
                        <Text style={styles.searchTitle}>Searching for partner...</Text>
                        <Text style={styles.searchSub}>
                            Matching {user.level} level ({user.gender_pref})
                        </Text>
                        <TouchableOpacity style={styles.cancelBtn} onPress={cancelSearch}>
                            <Text style={styles.cancelText}>Cancel Search</Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    <>
                        <Text style={styles.cardTitle}>Ready to Practice?</Text>
                        <Text style={styles.cardSub}>
                            You will connect directly to a voice call with an IELTS Cue Card once a partner is found.
                        </Text>
                        <TouchableOpacity style={styles.findBtn} onPress={findPartner}>
                            <Text style={styles.findText}>Find Speaking Partner</Text>
                        </TouchableOpacity>
                    </>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC', padding: 20, paddingTop: 56 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 },
    greeting: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
    meta: { fontSize: 13, color: '#64748B', marginTop: 2 },
    logout: { color: '#DC2626', fontWeight: '700', fontSize: 14 },
    centerCard: {
        flex: 1,
        maxHeight: 340,
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 26,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 14,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    cardTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
    cardSub: { fontSize: 14, color: '#475569', textAlign: 'center', lineHeight: 20 },
    findBtn: { backgroundColor: '#2563EB', paddingVertical: 15, paddingHorizontal: 28, borderRadius: 12, marginTop: 8 },
    findText: { color: '#fff', fontSize: 16, fontWeight: '700' },
    searchTitle: { fontSize: 19, fontWeight: '700', color: '#0F172A', marginTop: 8 },
    searchSub: { fontSize: 13, color: '#64748B' },
    cancelBtn: { backgroundColor: '#FEF2F2', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 10, marginTop: 8 },
    cancelText: { color: '#DC2626', fontWeight: '700' },
});