import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, Modal, Alert, StyleSheet } from 'react-native';
import { listItems, createItem, updateItem, deleteItem, money } from '../api/client';
import ItemForm from '../components/ItemForm';

export default function ItemsScreen() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const load = async () => {
    try { setLoading(true); const data = await listItems(); setItems(data); }
    catch (e) { Alert.alert('Error', e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const filtered = query.trim() ? items.filter(i => i.name.toLowerCase().includes(query.trim().toLowerCase())) : items;

  const openNew = () => { setEditItem(null); setModalOpen(true); };
  const openEdit = (it) => { setEditItem(it); setModalOpen(true); };

  const onSubmit = async (payload) => {
    try {
      if (editItem) await updateItem(editItem.id, payload);
      else await createItem(payload);
      setModalOpen(false);
      load();
    } catch (e) { Alert.alert('Error', e.message); }
  };

  const onDelete = async (id) => {
    Alert.alert('Delete Item?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try { await deleteItem(id); load(); } catch (e) { Alert.alert('Error', e.message); }
        }
      }
    ]);
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.rowBetween}>
        <TextInput placeholder="Search item..." value={query} onChangeText={setQuery} style={[styles.input, { flex: 1, marginRight: 8 }]} />
        <TouchableOpacity style={styles.primaryBtn} onPress={openNew}>
          <Text style={styles.btnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        refreshing={loading}
        onRefresh={load}
        data={filtered}
        keyExtractor={(it) => String(it.id)}
        contentContainerStyle={{ paddingVertical: 8 }}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        renderItem={({ item }) => (
          <View style={styles.itemRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemPrice}>₹ {money(item.price)}</Text>
            </View>
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => openEdit(item)}>
              <Text style={styles.btnText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.dangerBtn} onPress={() => onDelete(item.id)}>
              <Text style={styles.btnText}>Del</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      <Modal visible={modalOpen} animationType="slide" transparent>
        <View style={styles.modalWrap}>
          <View style={styles.modalCard}>
            <ItemForm initial={editItem} onCancel={() => setModalOpen(false)} onSubmit={onSubmit} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#fff', marginBottom: 8 },
  primaryBtn: { backgroundColor: '#111', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, alignItems: 'center' },
  secondaryBtn: { backgroundColor: '#555', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, alignItems: 'center', marginRight: 8 },
  dangerBtn: { backgroundColor: '#c62828', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, alignItems: 'center', marginLeft: 8 },
  btnText: { color: '#fff', fontWeight: '700' },
  itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 12, backgroundColor: '#fff', borderRadius: 8, elevation: 1, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  itemName: { fontSize: 16, fontWeight: '700' },
  itemPrice: { fontSize: 14, color: '#555' },
  modalWrap: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', padding: 16 },
  modalCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16 },
});