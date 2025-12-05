// src/HomeScreen.tsx

import React, { useEffect, useState, useRef } from 'react';
import { View, Text, Button, StyleSheet, FlatList, ActivityIndicator, Alert, RefreshControl, TextInput, TouchableOpacity } from 'react-native';
// Tambahkan tipe untuk Firestore
import { collection, getDocs, QuerySnapshot, DocumentData } from 'firebase/firestore'; 
import { auth, db } from './firebaseConfig';
import { storage } from './mmkvStorage';
import { signOut } from 'firebase/auth';
import AddStudentModal from './AddStudentModal'; 

// --- DEFINISI TIPE ---
interface Mahasiswa {
    id: string;
    Nama: string;
    NIM: string;
    Prodi: string;
    [key: string]: any; 
}
interface HomeScreenProps {
    setIsLoggedIn: (isLoggedIn: boolean) => void;
}

// Tipe untuk mengatasi masalah Node.js vs React Native Timeout
type TimerId = ReturnType<typeof setTimeout> | null; 

const HomeScreen: React.FC<HomeScreenProps> = ({ setIsLoggedIn }) => {
    const [dataMahasiswa, setDataMahasiswa] = useState<Mahasiswa[]>([]); 
    const [loading, setLoading] = useState(true); 
    const [isSearching, setIsSearching] = useState(false); 
    const [refreshing, setRefreshing] = useState(false); 
    const [searchQuery, setSearchQuery] = useState('');
    const [modalVisible, setModalVisible] = useState(false);
    
    const searchTimeout = useRef<TimerId>(null); 

    const fetchMahasiswaData = async (queryText = searchQuery) => {
        try {
            const mahasiswaRef = collection(db, 'mahasiswa');
            const querySnapshot: QuerySnapshot<DocumentData> = await getDocs(mahasiswaRef); 
            let listData: Mahasiswa[] = []; 
            
            querySnapshot.forEach((doc) => {
                listData.push({ 
                    id: doc.id, 
                    ...doc.data() as Omit<Mahasiswa, 'id'> 
                } as Mahasiswa); 
            });

            // Filter Data di sisi Klien (Pencarian)
            if (queryText && queryText.trim() !== '') {
                const lowerQuery = queryText.toLowerCase();
                listData = listData.filter(item => 
                    (item.Nama && typeof item.Nama === 'string' && item.Nama.toLowerCase().includes(lowerQuery)) ||
                    (item.NIM && typeof item.NIM === 'string' && item.NIM.toLowerCase().includes(lowerQuery))
                );
            }
            
            setDataMahasiswa(listData);

        } catch (error) {
            console.error("Error fetching data:", error);
            Alert.alert("Gagal Ambil Data", "Pastikan Rules Firestore Anda sudah diatur.");
        } finally {
            setLoading(false);
            setRefreshing(false);
            setIsSearching(false); 
        }
    };

    const handleSearchChange = (text: string) => { 
        setSearchQuery(text);
        
        if (searchTimeout.current) {
            clearTimeout(searchTimeout.current);
        }
        
        if (text.trim() !== '') {
            setIsSearching(true);
            searchTimeout.current = setTimeout(() => {
                fetchMahasiswaData(text); 
            }, 500); 
        } else {
            setIsSearching(false);
            fetchMahasiswaData('');
        }
    };
    
    const handleDataAdded = () => {
        setModalVisible(false);
        fetchMahasiswaData(); 
    };

    useEffect(() => {
        fetchMahasiswaData();
        
        return () => {
            if (searchTimeout.current) {
                clearTimeout(searchTimeout.current);
            }
        };
    }, []);
    
    const onRefresh = () => {
        setRefreshing(true);
        fetchMahasiswaData();
    };

    const handleLogout = async () => {
        try {
            await signOut(auth);
            // Perbaikan MMKV (asumsi 'remove' yang benar)
            storage.remove('user_token'); 
            setIsLoggedIn(false);
        } catch (error: any) {
            Alert.alert("Logout Gagal", error.message);
        }
    };

    const renderItem = ({ item }: { item: Mahasiswa }) => (
        <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.Nama}</Text>
            <View style={styles.detailRow}>
                <Text style={styles.cardTextLabel}>NIM:</Text>
                <Text style={styles.cardTextValue}>{item.NIM}</Text>
            </View>
            <View style={styles.detailRow}>
                <Text style={styles.cardTextLabel}>Prodi:</Text>
                <Text style={styles.cardTextValue}>{item.Prodi}</Text>
            </View>
        </View>
    );

    if (loading && !refreshing && !isSearching) {
        return (
            <View style={styles.loading}>
                <ActivityIndicator size="large" color="#007bff" />
                <Text style={{marginTop: 10, color: '#333'}}>Memuat data awal...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Modal Tambah Data */}
            <AddStudentModal 
                visible={modalVisible} 
                onClose={() => setModalVisible(false)} 
                onDataAdded={handleDataAdded}
            />
            
            <View style={styles.header}>
                <Text style={styles.mainTitle}>Data Mahasiswa UNDIP</Text>
                <Button title="LOGOUT" onPress={handleLogout} color="#dc3545" />
            </View>
            
            {/* Kolom Pencarian */}
            <TextInput
                style={styles.searchInput}
                placeholder="Cari Nama atau NIM..."
                placeholderTextColor="#999"
                value={searchQuery}
                onChangeText={handleSearchChange}
            />
            
            {(isSearching || refreshing) && 
            <ActivityIndicator size="small" color="#007bff" style={{marginBottom: 10}} />}


            {dataMahasiswa.length > 0 ? (
                <FlatList
                    data={dataMahasiswa}
                    renderItem={renderItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.list}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#007bff']} />}
                />
            ) : (
                <Text style={styles.emptyText}>
                    {searchQuery ? `Tidak ada hasil untuk "${searchQuery}"` : 'Tekan tombol (+) untuk menambah data.'}
                </Text>
            )}

            {/* Floating Action Button untuk Tambah Data */}
            <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)} activeOpacity={0.8}>
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, paddingTop: 50, paddingHorizontal: 15, backgroundColor: '#f0f4f8' },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    mainTitle: { fontSize: 22, fontWeight: 'bold', color: '#0058a3' },
    searchInput: { borderWidth: 1, borderColor: '#ddd', padding: 12, marginBottom: 15, borderRadius: 8, backgroundColor: '#fff', color: '#333', elevation: 2 },
    card: { backgroundColor: '#fff', padding: 18, borderRadius: 10, marginBottom: 12, elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
    cardTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8, color: '#007bff' },
    detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
    cardTextLabel: { fontSize: 14, color: '#777', fontWeight: '500' },
    cardTextValue: { fontSize: 14, color: '#333', fontWeight: '600' },
    loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
    emptyText: { textAlign: 'center', marginTop: 50, color: '#666' },
    list: { paddingBottom: 80 }, 
    fab: { position: 'absolute', width: 60, height: 60, alignItems: 'center', justifyContent: 'center', right: 20, bottom: 20, backgroundColor: '#28a745', borderRadius: 30, elevation: 8, shadowColor: '#000', shadowOpacity: 0.4, shadowOffset: { width: 0, height: 4 }, shadowRadius: 5, },
    fabText: { fontSize: 28, color: 'white', lineHeight: 30 }
});

export default HomeScreen;