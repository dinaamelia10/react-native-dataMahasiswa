// app/index.tsx (atau .jsx)

// app/(tabs)/index.tsx
// Perbaiki path menjadi:
import AuthWrapper from '../../src/AuthWrapper';// Sesuaikan path ini jika Anda menempatkan src/ di lokasi lain

export default function AppEntryPoint() {
  // index.tsx akan menampilkan AuthWrapper, dan AuthWrapper
  // yang akan memutuskan tampilan mana yang harus dilihat user.
  return <AuthWrapper />;
}