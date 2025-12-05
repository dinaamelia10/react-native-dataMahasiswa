// src/AuthWrapper.tsx
import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import AuthScreen from './AuthScreen';
import HomeScreen from './HomeScreen';
import { storage } from './mmkvStorage';


import './firebaseConfig'; 

export default function AuthWrapper() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Mengecek token lokal saat aplikasi pertama kali dibuka (Sinkron dengan MMKV)
  useEffect(() => {
    const checkLoginStatus = () => { 
      try {
        const token = storage.getString('user_token'); 
        if (token) {
          setIsLoggedIn(true);
        }
      } catch (e) {
        console.error("Error reading token:", e);
      } finally {
        setIsLoading(false);
      }
    };

    checkLoginStatus();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
      </View>
    );
  }

  // Tampilkan HomeScreen jika sudah login, AuthScreen jika belum
  return isLoggedIn ? (
    <HomeScreen setIsLoggedIn={setIsLoggedIn} />
  ) : (
    <AuthScreen setIsLoggedIn={setIsLoggedIn} />
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
  },
});