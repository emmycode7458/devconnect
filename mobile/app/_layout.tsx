import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { AuthProvider, useAuth } from '../context/AuthContext';

function RootLayoutNav() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (isLoading) return;
    const inAuthGroup = segments[0] === 'auth';
    if (!user && !inAuthGroup) {
      setTimeout(() => router.replace('/auth/login'), 100);
    }
    if (user && inAuthGroup) {
      setTimeout(() => router.replace('/main/explore'), 100);
    }
  }, [user, isLoading, segments]);

  return (
    <Stack screenOptions={{
      headerShown: false,
      contentStyle: { backgroundColor: '#09090b' },
      animation: 'none',
    }} />
  );
}

export default function RootLayout() {
  return <AuthProvider><RootLayoutNav /></AuthProvider>;
}