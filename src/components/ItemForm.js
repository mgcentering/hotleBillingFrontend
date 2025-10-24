import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Platform } from 'react-native';

export default function ItemForm({ initial, onCancel, onSubmit }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');

  useEffect(() => {
    if (initial) { setName(initial.name); setPrice(String(initial.price)); }
  }, [initial]);

  const save = () => {
    const nm = name.trim();
    const pr = Number(price);
    if (!nm) return Alert.alert('Validation', 'Name is required');
    if (!(pr >= 0)) return Alert.alert('Validation', 'Price must be 0 or more');
    onSubmit({ name: nm, price: pr });
  };

  return (
    <View>
      <Text style={styles.title}>{initial ? 'Edit Item' : 'Add Item'}</Text>
      <TextInput placeholder="Item name" value={name} onChangeText={setName} style={styles.input} />
      <TextInput placeholder="Price" value={String(price)} onChangeText={setPrice}
                 keyboardType={Platform.OS === 'ios' ? 'decimal-pad' : 'numeric'} style={styles.input} />
      <View style={{ flexDirection: 'row' }}>
        <TouchableOpacity style={[styles.secondaryBtn, { flex: 1, marginRight: 8 }]} onPress={onCancel}>
          <Text style={styles.btnText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.primaryBtn, { flex: 1 }]} onPress={save}>
          <Text style={styles.btnText}>{initial ? 'Update' : 'Save'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 18, fontWeight: '800', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#fff', marginBottom: 8 },
  primaryBtn: { backgroundColor: '#111', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, alignItems: 'center' },
  secondaryBtn: { backgroundColor: '#555', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700' },
});