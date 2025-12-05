import { Stack, Redirect } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';

// Import komponen/fungsi yang dibutuhkan
import AuthWrapper from '../src/AuthWrapper'; 
import { storage } from '../src/mmkvStorage';

// Custom Hook Sederhana untuk mendapatkan status MMKV
function useAuthStatus() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkStatus = () => {
      // MMKV get string sinkron
      const token = storage.getString('user_token'); 
      setIsLoggedIn(!!token);
      setIsLoading(false);
    };
    checkStatus();
  }, []);

  return { isLoggedIn, isLoading, setIsLoggedIn };
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
});

export default function RootLayout() {
  const { isLoggedIn, isLoading, setIsLoggedIn } = useAuthStatus();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text style={{ marginTop: 10 }}>Memeriksa status...</Text>
      </View>
    );
  }

  return (
    // TAMBAHKAN INI: Sembunyikan Header secara global untuk Stack ini
    <Stack screenOptions={{ headerShown: false }}> 
      {/* 1. Jika BELUM Login, tampilkan AuthScreen (Login) sebagai Stack terpisah */}
      {!isLoggedIn && (
        <Stack.Screen 
          name="index"
          options={{ 
            headerShown: false,
            title: "Login",
            animation: 'none' 
          }}
        />
      )}
      
      {/* 2. Jika SUDAH Login, tampilkan Tab Layout untuk Main App */}
      {isLoggedIn && (
        <Stack.Screen 
          name="(tabs)" // Rute ke folder tabs
          options={{ headerShown: false, animation: 'none' }}
        />
      )}
      
      {/* Aturan Fallback/Redirect */}
      <Stack.Screen name="[...missing]" redirect />
      
      {/* Jika sudah login, kita redirect rute awal ke tabs */}
      {isLoggedIn && <Redirect href="/(tabs)" />}
      
    </Stack>
  );
}