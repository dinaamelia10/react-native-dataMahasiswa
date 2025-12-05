// src/firebaseConfig.ts
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDB7wVVHoyGkh56YlarbQNRY8z-kFkn0TI",
  authDomain: "studentdataapp-ca46d.firebaseapp.com",
  projectId: "studentdataapp-ca46d",
  storageBucket: "studentdataapp-ca46d.firebasestorage.app",
  messagingSenderId: "516809120471",
  appId: "1:516809120471:web:df3bc79ab458a4f7362e92",
  measurementId: "G-W0W6ES49Y5"
};

// Pastikan hanya inisialisasi jika belum ada aplikasi yang aktif
let app;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp(); // Gunakan aplikasi yang sudah ada
}

export const auth = getAuth(app);
export const db = getFirestore(app);