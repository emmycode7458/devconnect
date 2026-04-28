import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator, ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) { setError('All fields required'); return; }
    setError(''); setLoading(true);
    try {
      await login(email.toLowerCase().trim(), password);
      router.replace('/main/explore');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.inner} keyboardShouldPersistTaps="handled">
        <Text style={s.logo}>DevConnect</Text>
        <Text style={s.subtitle}>sign in to your account</Text>

        {error ? <View style={s.errorBox}><Text style={s.errorText}>{error}</Text></View> : null}

        <View style={s.card}>
          <Text style={s.label}>EMAIL</Text>
          <TextInput style={s.input} value={email} onChangeText={setEmail}
            placeholder="you@example.com" placeholderTextColor="#52525b"
            keyboardType="email-address" autoCapitalize="none" />

          <Text style={s.label}>PASSWORD</Text>
          <TextInput style={s.input} value={password} onChangeText={setPassword}
            placeholder="••••••••" placeholderTextColor="#52525b" secureTextEntry />

          <TouchableOpacity style={s.btn} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color="#09090b" />
              : <Text style={s.btnText}>sign_in()</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/auth/register')} style={s.linkRow}>
            <Text style={s.linkText}>no account? <Text style={s.link}>register →</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09090b' },
  inner: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logo: { fontFamily: 'monospace', fontSize: 26, fontWeight: '700', color: '#22d3ee', textAlign: 'center', marginBottom: 6 },
  subtitle: { fontFamily: 'monospace', fontSize: 13, color: '#71717a', textAlign: 'center', marginBottom: 32 },
  errorBox: { backgroundColor: 'rgba(248,113,113,0.1)', borderWidth: 1, borderColor: 'rgba(248,113,113,0.3)', borderRadius: 10, padding: 12, marginBottom: 16 },
  errorText: { fontFamily: 'monospace', fontSize: 13, color: '#f87171' },
  card: { backgroundColor: '#111113', borderRadius: 20, padding: 24, borderWidth: 1, borderColor: '#27272a' },
  label: { fontFamily: 'monospace', fontSize: 11, color: '#71717a', marginBottom: 8, marginTop: 4 },
  input: { backgroundColor: '#18181b', borderRadius: 10, padding: 14, fontFamily: 'monospace', fontSize: 14, color: '#fafafa', borderWidth: 1, borderColor: '#27272a', marginBottom: 16 },
  btn: { backgroundColor: '#22d3ee', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8 },
  btnText: { fontFamily: 'monospace', fontWeight: '600', color: '#09090b', fontSize: 15 },
  linkRow: { marginTop: 20, alignItems: 'center' },
  linkText: { fontFamily: 'monospace', fontSize: 13, color: '#71717a' },
  link: { color: '#22d3ee' },
});
