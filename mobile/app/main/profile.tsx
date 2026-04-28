import { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, SafeAreaView, ActivityIndicator
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { usersApi } from '../../api/users';
import { useAuth } from '../../context/AuthContext';

interface User {
  id: string; name: string; email: string; bio: string | null;
  skills: string[]; github_url: string | null; followers_count?: number;
  following_count?: number; is_following?: boolean;
}

function getInitials(n: string) {
  return n.split(' ').map(x => x[0]).join('').toUpperCase().slice(0, 2);
}

export default function ProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user: me } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<User | null>(null);
  const [followers, setFollowers] = useState<User[]>([]);
  const [following, setFollowing] = useState<User[]>([]);
  const [tab, setTab] = useState<'followers' | 'following'>('followers');
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);

  const isMe = me?.id === id;

  useEffect(() => {
    if (!id) return;
    Promise.all([
      usersApi.getProfile(id),
      usersApi.getFollowers(id),
      usersApi.getFollowing(id),
    ]).then(([p, f, fo]) => { setProfile(p); setFollowers(f); setFollowing(fo); })
      .catch(() => router.back())
      .finally(() => setLoading(false));
  }, [id]);

  const handleFollow = async () => {
    if (!profile) return;
    setFollowLoading(true);
    try {
      if (profile.is_following) {
        await usersApi.unfollow(profile.id);
        setProfile(p => p ? { ...p, is_following: false, followers_count: (p.followers_count ?? 1) - 1 } : p);
      } else {
        await usersApi.follow(profile.id);
        setProfile(p => p ? { ...p, is_following: true, followers_count: (p.followers_count ?? 0) + 1 } : p);
      }
    } catch (e) { console.error(e); }
    finally { setFollowLoading(false); }
  };

  if (loading) return (
    <SafeAreaView style={s.container}>
      <View style={s.center}><ActivityIndicator color="#22d3ee" /></View>
    </SafeAreaView>
  );

  if (!profile) return null;

  const list = tab === 'followers' ? followers : following;

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={s.back}>← back</Text>
        </TouchableOpacity>
        <Text style={s.headerTitle}>{isMe ? 'my profile' : 'profile'}</Text>
        <View style={{ width: 48 }} />
      </View>

      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.card}>
          <View style={s.topRow}>
            <View style={s.avatar}>
              <Text style={s.avatarText}>{getInitials(profile.name)}</Text>
            </View>
            <View style={s.nameBlock}>
              <Text style={s.name}>{profile.name}</Text>
              <Text style={s.email}>{profile.email}</Text>
            </View>
          </View>

          {profile.bio ? <Text style={s.bio}>{profile.bio}</Text> : null}

          {profile.skills?.length > 0 && (
            <View style={s.skills}>
              {profile.skills.map(sk => (
                <View key={sk} style={s.skill}><Text style={s.skillText}>{sk}</Text></View>
              ))}
            </View>
          )}

          <View style={s.statsRow}>
            <View style={s.stat}><Text style={s.statNum}>{profile.followers_count ?? 0}</Text><Text style={s.statLabel}>followers</Text></View>
            <View style={s.stat}><Text style={s.statNum}>{profile.following_count ?? 0}</Text><Text style={s.statLabel}>following</Text></View>
            <View style={s.stat}><Text style={s.statNum}>{profile.skills?.length ?? 0}</Text><Text style={s.statLabel}>skills</Text></View>
          </View>

          {!isMe && (
            <TouchableOpacity
              style={[s.followBtn, profile.is_following && s.followBtnActive]}
              onPress={handleFollow} disabled={followLoading}>
              <Text style={[s.followBtnText, profile.is_following && s.followBtnTextActive]}>
                {followLoading ? '...' : profile.is_following ? 'unfollow' : '+ follow'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Tabs */}
        <View style={s.tabs}>
          {(['followers', 'following'] as const).map(t => (
            <TouchableOpacity key={t} style={[s.tab, tab === t && s.tabActive]} onPress={() => setTab(t)}>
              <Text style={[s.tabText, tab === t && s.tabTextActive]}>
                {t} ({t === 'followers' ? followers.length : following.length})
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {list.map(u => (
          <TouchableOpacity key={u.id} style={s.userRow}
            onPress={() => router.push({ pathname: '/main/profile', params: { id: u.id } })}>
            <View style={s.smallAvatar}>
              <Text style={s.smallAvatarText}>{getInitials(u.name)}</Text>
            </View>
            <View>
              <Text style={s.rowName}>{u.name}</Text>
              <Text style={s.rowEmail}>{u.email}</Text>
            </View>
          </TouchableOpacity>
        ))}
        {list.length === 0 && (
          <Text style={s.empty}>// no {tab} yet</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09090b' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#27272a' },
  back: { fontFamily: 'monospace', fontSize: 13, color: '#22d3ee' },
  headerTitle: { fontFamily: 'monospace', fontSize: 14, color: '#fafafa', fontWeight: '600' },
  scroll: { padding: 16, paddingBottom: 32 },
  card: { backgroundColor: '#111113', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: '#27272a', marginBottom: 16 },
  topRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  avatar: { width: 60, height: 60, borderRadius: 16, backgroundColor: 'rgba(34,211,238,0.12)', borderWidth: 1, borderColor: 'rgba(34,211,238,0.2)', alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  avatarText: { fontFamily: 'monospace', fontWeight: '700', fontSize: 20, color: '#22d3ee' },
  nameBlock: { flex: 1 },
  name: { fontFamily: 'monospace', fontWeight: '700', fontSize: 17, color: '#fafafa' },
  email: { fontFamily: 'monospace', fontSize: 12, color: '#71717a', marginTop: 2 },
  bio: { fontFamily: 'monospace', fontSize: 13, color: '#a1a1aa', lineHeight: 20, marginBottom: 12 },
  skills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14 },
  skill: { backgroundColor: 'rgba(34,211,238,0.08)', borderRadius: 6, borderWidth: 1, borderColor: 'rgba(34,211,238,0.15)', paddingHorizontal: 10, paddingVertical: 4 },
  skillText: { fontFamily: 'monospace', fontSize: 12, color: '#22d3ee' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 14, borderTopWidth: 1, borderTopColor: '#27272a', marginBottom: 12 },
  stat: { alignItems: 'center' },
  statNum: { fontFamily: 'monospace', fontWeight: '700', fontSize: 20, color: '#fafafa' },
  statLabel: { fontFamily: 'monospace', fontSize: 11, color: '#71717a', marginTop: 2 },
  followBtn: { backgroundColor: 'rgba(34,211,238,0.1)', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(34,211,238,0.3)' },
  followBtnActive: { backgroundColor: 'transparent', borderColor: '#27272a' },
  followBtnText: { fontFamily: 'monospace', fontWeight: '600', fontSize: 14, color: '#22d3ee' },
  followBtnTextActive: { color: '#71717a' },
  tabs: { flexDirection: 'row', backgroundColor: '#111113', borderRadius: 12, padding: 4, marginBottom: 12, borderWidth: 1, borderColor: '#27272a' },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: 'center' },
  tabActive: { backgroundColor: 'rgba(34,211,238,0.1)' },
  tabText: { fontFamily: 'monospace', fontSize: 12, color: '#71717a' },
  tabTextActive: { color: '#22d3ee' },
  userRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#111113', borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#27272a' },
  smallAvatar: { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(34,211,238,0.1)', borderWidth: 1, borderColor: 'rgba(34,211,238,0.2)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  smallAvatarText: { fontFamily: 'monospace', fontWeight: '700', fontSize: 12, color: '#22d3ee' },
  rowName: { fontFamily: 'monospace', fontWeight: '600', fontSize: 13, color: '#fafafa' },
  rowEmail: { fontFamily: 'monospace', fontSize: 11, color: '#71717a', marginTop: 1 },
  empty: { textAlign: 'center', fontFamily: 'monospace', fontSize: 13, color: '#71717a', marginTop: 20 },
});
