// src/AddStudentModal.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Modal, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
// Mengganti addDoc dengan setDoc, dan menambahkan getDocs untuk query
import { collection, setDoc, doc, getDocs } from 'firebase/firestore'; 
import { db } from './firebaseConfig';

interface AddStudentModalProps {
    visible: boolean;
    onClose: () => void;
    onDataAdded: () => void;
}

const AddStudentModal: React.FC<AddStudentModalProps> = ({ visible, onClose, onDataAdded }) => {
  const [Nama, setNama] = useState('');
  const [NIM, setNIM] = useState('');
  const [Prodi, setProdi] = useState('');
  const [loading, setLoading] = useState(false);

  // Fungsi utilitas untuk menghasilkan ID berurutan berikutnya
  const getNextDocumentId = async () => {
    try {
        const querySnapshot = await getDocs(collection(db, 'mahasiswa'));
        let maxIdNumber = 0;
        
        querySnapshot.forEach(doc => {
            const id = doc.id;
            if (id.startsWith('MHS')) {
                const numberPart = parseInt(id.substring(3), 10); // Ambil angka (cth: 002 -> 2)
                if (!isNaN(numberPart) && numberPart > maxIdNumber) {
                    maxIdNumber = numberPart;
                }
            }
        });

        const nextNumber = maxIdNumber + 1;
        // Format kembali menjadi MHS003, MHS004, dst.
        const nextId = 'MHS' + nextNumber.toString().padStart(3, '0'); 
        return nextId;
        
    } catch (error) {
        console.error("Error calculating next ID:", error);
        // Fallback ke ID acak jika gagal menghitung
        return doc(collection(db, 'mahasiswa')).id; 
    }
  };

  const handleAddStudent = async () => {
    if (!Nama || !NIM || !Prodi) {
      Alert.alert("Input Gagal", "Semua kolom harus diisi!");
      return;
    }

    setLoading(true);
    try {
      // 1. Hitung ID berikutnya (MHS00x)
      const newDocumentId = await getNextDocumentId();
      
      // 2. Simpan data menggunakan setDoc dengan ID yang telah ditentukan
      await setDoc(doc(db, 'mahasiswa', newDocumentId), {
        Nama: Nama,
        NIM: NIM,
        Prodi: Prodi,
      });

      Alert.alert("Sukses", `Data mahasiswa berhasil ditambahkan dengan ID: ${newDocumentId}!`);
      onDataAdded();
      // Reset form dan tutup modal
      setNama('');
      setNIM('');
      setProdi('');
      onClose();
    } catch (error) {
      console.error("Error adding document: ", error);
      Alert.alert("Gagal Menyimpan", "Terjadi kesalahan saat menyimpan data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.centeredView}>
        <View style={styles.modalView}>
          <Text style={styles.modalTitle}>Input Data Mahasiswa Baru</Text>
          <TextInput
            style={styles.input}
            placeholder="Nama Lengkap"
            placeholderTextColor="#999"
            value={Nama}
            onChangeText={setNama}
            editable={!loading}
          />
          <TextInput
            style={styles.input}
            placeholder="NIM (Nomor Induk Mahasiswa)"
            placeholderTextColor="#999"
            value={NIM}
            onChangeText={setNIM}
            keyboardType="numeric"
            editable={!loading}
          />
          <TextInput
            style={styles.input}
            placeholder="Program Studi"
            placeholderTextColor="#999"
            value={Prodi}
            onChangeText={setProdi}
            editable={!loading}
          />
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={[styles.button, { backgroundColor: '#28a745', opacity: loading ? 0.6 : 1 }]} 
              onPress={handleAddStudent} 
              disabled={loading}
              activeOpacity={0.7}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Simpan</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.button, { backgroundColor: '#6c757d', marginLeft: 10, opacity: loading ? 0.6 : 1 }]} 
              onPress={onClose} 
              disabled={loading}
              activeOpacity={0.7}
            >
              <Text style={styles.buttonText}>Batal</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  centeredView: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.6)' },
  modalView: { margin: 20, backgroundColor: 'white', borderRadius: 15, padding: 30, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 10, width: '90%' },
  modalTitle: { marginBottom: 10, fontSize: 22, fontWeight: 'bold', textAlign: 'center', color: '#333' },
  idNote: { marginBottom: 15, fontSize: 14, color: '#007bff' },
  input: { width: '100%', borderWidth: 1, borderColor: '#ddd', padding: 12, marginBottom: 15, borderRadius: 8, backgroundColor: '#fafafa', color: '#333' },
  buttonContainer: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginTop: 15 },
  button: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});

export default AddStudentModal;