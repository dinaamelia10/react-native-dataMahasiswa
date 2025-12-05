// src/AuthScreen.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, ActivityIndicator, Image, TouchableOpacity } from 'react-native';
import { signInWithEmailAndPassword, UserCredential } from 'firebase/auth';
// Perubahan di sini: Mengganti AsyncStorage dengan MMKV
import { storage } from './mmkvStorage'; 
import { auth } from './firebaseConfig';
import { Ionicons } from '@expo/vector-icons'; 

// Perhatian: Path logo Anda telah diubah menjadi: '../assets/images/Undip.png'
const UndipLogo = require('../assets/images/Undip.png'); 

const AuthScreen = ({ setIsLoggedIn }: { setIsLoggedIn: (isLoggedIn: boolean) => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false); 
  
  // Fungsi untuk menyimpan token ke MMKV
  const storeToken = (userCredential: UserCredential) => {
    try {
      const uid = userCredential.user.uid;
      // Perubahan MMKV: storage.set() adalah sinkron
      storage.set('user_token', uid); 
      setIsLoggedIn(true);
    } catch (e) {
      console.error("Gagal menyimpan token:", e);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
        Alert.alert("Gagal", "Email dan Password tidak boleh kosong.");
        return;
    }
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Memanggil storeToken setelah berhasil login
      storeToken(userCredential); 
      
    } catch (error: any) {
      setLoading(false);
      let errorMessage = "Terjadi kesalahan. Coba lagi.";
      if (error.code === 'auth/invalid-email' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
        errorMessage = "Email atau Password salah atau user tidak terdaftar.";
      }
      Alert.alert("Login Gagal", errorMessage);
    }
  };

  // ... (Sisa JSX tetap sama)
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image source={UndipLogo} style={styles.logo} />
        <Text style={styles.title}>Data Mahasiswa UNDIP</Text>
      </View>
      
      <View style={styles.formContainer}>
        <Text style={styles.subtitle}>Selamat Datang!</Text>
        
        {/* Input Email */}
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#999"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!loading}
        />
        
        {/* Input Password dengan Toggle Mata */}
        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.passwordInput}
            placeholder="Password"
            placeholderTextColor="#999"
            value={password}
            onChangeText={setPassword}
            // Menggunakan state untuk mengatur visibilitas
            secureTextEntry={!showPassword} 
            editable={!loading}
          />
          <TouchableOpacity 
            style={styles.eyeIcon}
            onPress={() => setShowPassword(!showPassword)}
            activeOpacity={0.7}
          >
            <Ionicons 
              name={showPassword ? 'eye-off' : 'eye'} 
              size={24} 
              color="#888" // Warna ikon yang lebih lembut
            />
          </TouchableOpacity>
        </View>
        
        {/* Tombol Login */}
        <TouchableOpacity 
          style={[styles.button, {opacity: loading ? 0.6 : 1}]} 
          onPress={handleLogin} 
          disabled={loading}
          activeOpacity={0.7} 
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.buttonText}>LOGIN</Text>
          )}
        </TouchableOpacity>

      </View>
      <Text style={styles.note}>
        * Pastikan Email dan Password Anda Benar.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0f4f8',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 30,
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logo: {
        width: 100,
        height: 100,
        marginBottom: 15,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#0058a3',
    },
    subtitle: {
        fontSize: 18,
        marginBottom: 20,
        color: '#333',
        textAlign: 'center',
    },
    formContainer: {
        width: '100%',
        maxWidth: 380,
        padding: 25,
        backgroundColor: '#fff',
        borderRadius: 12,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
    },

    // INPUT EMAIL STANDAR
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        backgroundColor: '#fafafa',
        color: '#333',
        padding: 15,
        marginBottom: 15,
        borderRadius: 8,
        fontSize: 16,
    },

    // CONTAINER UNTUK PASSWORD + IKON (Menggantikan style input standar)
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#ddd',
        backgroundColor: '#fafafa',
        borderRadius: 8,
        marginBottom: 15,
    },
    passwordInput: {
        flex: 1,
        color: '#333',
        padding: 15,
        fontSize: 16,
        // Hapus padding/margin yang tumpang tindih
    },
    eyeIcon: {
        paddingHorizontal: 15, // Padding horizontal agar ikon tidak terlalu mepet
        paddingVertical: 10,
    },

    button: {
        backgroundColor: '#007bff',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10,
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    note: {
        marginTop: 30,
        fontSize: 13,
        color: '#777',
        textAlign: 'center',
    },
});

export default AuthScreen;