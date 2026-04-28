import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator, ScrollView
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

export default function RegisterScreen() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) { setError('All fields required'); return; }
    setError(''); setLoading(true);
    try {
      await register(email.toLowerCase().trim(), password, name.trim());
      setTimeout(() => router.replace('/main/explore'), 100);    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={s.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.inner} keyboardShouldPersistTaps="handled">
        <Text style={s.logo}>DevConnect </Text>
        <Text style={s.subtitle}>create your developer profile</Text>

        {error ? <View style={s.errorBox}><Text style={s.errorText}>{error}</Text></View> : null}

        <View style={s.card}>
          {[
            { label: 'FULL NAME', value: name, set: setName, placeholder: 'Ada Lovelace', secure: false, keyboard: 'default' as const },
            { label: 'EMAIL', value: email, set: setEmail, placeholder: 'you@example.com', secure: false, keyboard: 'email-address' as const },
            { label: 'PASSWORD', value: password, set: setPassword, placeholder: '••••••••', secure: true, keyboard: 'default' as const },
          ].map(f => (
            <View key={f.label}>
              <Text style={s.label}>{f.label}</Text>
              <TextInput style={s.input} value={f.value} onChangeText={f.set}
                placeholder={f.placeholder} placeholderTextColor="#52525b"
                secureTextEntry={f.secure} keyboardType={f.keyboard}
                autoCapitalize={f.keyboard === 'email-address' ? 'none' : 'words'} />
            </View>
          ))}

          <TouchableOpacity style={s.btn} onPress={handleRegister} disabled={loading}>
            {loading ? <ActivityIndicator color="#09090b" />
              : <Text style={s.btnText}>create_account()</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setTimeout(() => router.replace('/auth/login'), 100)} style={s.linkRow}>
            <Text style={s.linkText}>have an account? <Text style={s.link}>sign in →</Text></Text>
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
