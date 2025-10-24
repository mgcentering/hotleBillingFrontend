import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { money } from '../api/client';

export default function LineRow({ item, onDelete }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.col, { flex: 2 }]} numberOfLines={1}>{item.name}</Text>
      <Text style={[styles.col, { textAlign: 'right' }]}>{item.qty}</Text>
      <Text style={[styles.col, { textAlign: 'right' }]}>₹ {money(item.price)}</Text>
      <Text style={[styles.col, { textAlign: 'right' }]}>₹ {money(item.line_total)}</Text>
      <TouchableOpacity style={styles.dangerBtn} onPress={onDelete}>
        <Text style={styles.btnText}>Del</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 12, backgroundColor: '#fff', borderRadius: 8, marginBottom: 8, elevation: 1, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  col: { flex: 1, fontSize: 14 },
  dangerBtn: { backgroundColor: '#c62828', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, alignItems: 'center', marginLeft: 8 },
  btnText: { color: '#fff', fontWeight: '700' },
});
