import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, SafeAreaView
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { usersApi } from '../../api/users';

interface User {
  id: string; name: string; email: string; bio: string | null;
  skills: string[]; followers_count?: number; following_count?: number; is_following?: boolean;
}

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export default function ExploreScreen() {
  const { user: me, logout } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchUsers = useCallback(async (q?: string) => {
    setLoading(true);
    try {
      const data = await usersApi.explore(q);
      setUsers(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  useEffect(() => {
    const t = setTimeout(() => fetchUsers(query || undefined), 400);
    return () => clearTimeout(t);
  }, [query, fetchUsers]);

  const handleFollow = async (user: User) => {
    try {
      if (user.is_following) {
        await usersApi.unfollow(user.id);
        setUsers(p => p.map(u => u.id === user.id ? { ...u, is_following: false } : u));
      } else {
        await usersApi.follow(user.id);
        setUsers(p => p.map(u => u.id === user.id ? { ...u, is_following: true } : u));
      }
    } catch (e) { console.error(e); }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/auth/login');
  };

  const renderUser = ({ item }: { item: User }) => (
    <TouchableOpacity style={s.card} onPress={() => router.push({ pathname: '/main/profile', params: { id: item.id } })}>
      <View style={s.cardRow}>
        <View style={s.avatar}>
          <Text style={s.avatarText}>{getInitials(item.name)}</Text>
        </View>
        <View style={s.cardInfo}>
          <Text style={s.cardName}>{item.name}</Text>
          <Text style={s.cardEmail}>{item.email}</Text>
        </View>
        {me?.id !== item.id && (
          <TouchableOpacity
            style={[s.followBtn, item.is_following && s.followBtnActive]}
            onPress={() => handleFollow(item)}>
            <Text style={[s.followBtnText, item.is_following && s.followBtnTextActive]}>
              {item.is_following ? 'following' : 'follow'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      {item.bio ? <Text style={s.bio} numberOfLines={2}>{item.bio}</Text> : null}
      {item.skills?.length > 0 && (
        <View style={s.skills}>
          {item.skills.slice(0, 4).map(sk => (
            <View key={sk} style={s.skill}><Text style={s.skillText}>{sk}</Text></View>
          ))}
        </View>
      )}
      <View style={s.stats}>
        <Text style={s.statText}><Text style={s.statNum}>{item.followers_count ?? 0}</Text> followers</Text>
        <Text style={s.statText}>  <Text style={s.statNum}>{item.following_count ?? 0}</Text> following</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <Text style={s.logo}>&lt;DevConnect /&gt;</Text>
        <TouchableOpacity onPress={handleLogout}><Text style={s.logoutBtn}>logout</Text></TouchableOpacity>
      </View>

      <View style={s.searchRow}>
        <Text style={s.searchDollar}>$</Text>
        <TextInput style={s.search} value={query} onChangeText={setQuery}
          placeholder="search developers..." placeholderTextColor="#52525b" />
      </View>

      {loading ? (
        <View style={s.center}><ActivityIndicator color="#22d3ee" /></View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={u => u.id}
          renderItem={renderUser}
          contentContainerStyle={s.list}
          ListEmptyComponent={
            <Text style={s.empty}>// no developers found</Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09090b' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#27272a' },
  logo: { fontFamily: 'monospace', fontSize: 18, fontWeight: '700', color: '#22d3ee' },
  logoutBtn: { fontFamily: 'monospace', fontSize: 12, color: '#71717a' },
  searchRow: { flexDirection: 'row', alignItems: 'center', margin: 16, backgroundColor: '#111113', borderRadius: 12, borderWidth: 1, borderColor: '#27272a', paddingHorizontal: 14 },
  searchDollar: { fontFamily: 'monospace', fontSize: 14, color: '#71717a', marginRight: 8 },
  search: { flex: 1, fontFamily: 'monospace', fontSize: 14, color: '#fafafa', paddingVertical: 12 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  card: { backgroundColor: '#111113', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#27272a' },
  cardRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(34,211,238,0.12)', borderWidth: 1, borderColor: 'rgba(34,211,238,0.2)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { fontFamily: 'monospace', fontWeight: '700', fontSize: 14, color: '#22d3ee' },
  cardInfo: { flex: 1 },
  cardName: { fontFamily: 'monospace', fontWeight: '600', fontSize: 14, color: '#fafafa' },
  cardEmail: { fontFamily: 'monospace', fontSize: 12, color: '#71717a', marginTop: 1 },
  followBtn: { backgroundColor: 'rgba(34,211,238,0.1)', borderRadius: 8, borderWidth: 1, borderColor: 'rgba(34,211,238,0.3)', paddingHorizontal: 12, paddingVertical: 6 },
  followBtnActive: { backgroundColor: 'transparent', borderColor: '#27272a' },
  followBtnText: { fontFamily: 'monospace', fontSize: 12, color: '#22d3ee' },
  followBtnTextActive: { color: '#71717a' },
  bio: { fontFamily: 'monospace', fontSize: 12, color: '#71717a', marginBottom: 8, lineHeight: 18 },
  skills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  skill: { backgroundColor: 'rgba(34,211,238,0.08)', borderRadius: 6, borderWidth: 1, borderColor: 'rgba(34,211,238,0.15)', paddingHorizontal: 8, paddingVertical: 3 },
  skillText: { fontFamily: 'monospace', fontSize: 11, color: '#22d3ee' },
  stats: { flexDirection: 'row', marginTop: 4 },
  statText: { fontFamily: 'monospace', fontSize: 11, color: '#71717a' },
  statNum: { color: '#fafafa', fontWeight: '600' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { textAlign: 'center', fontFamily: 'monospace', fontSize: 13, color: '#71717a', marginTop: 40 },
});
