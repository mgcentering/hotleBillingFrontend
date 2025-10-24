import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, Modal, Alert, StyleSheet, Platform } from 'react-native';
import { listItems, createBill, money } from '../api/client';
import LineRow from '../components/LineRow';

export default function BillingScreen() {
  const [items, setItems] = useState([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [qty, setQty] = useState(''); // empty by default
  const [lines, setLines] = useState([]);
  const [touched, setTouched] = useState(false); // for required validation visuals

  useEffect(() => { (async () => {
    try { const data = await listItems(); setItems(data); }
    catch (e) { Alert.alert('Error', e.message); }
  })(); }, []);

  const addLine = () => {
    setTouched(true);
    if (!selectedItem || !qty || Number(qty) <= 0) {
      return Alert.alert('Required', !selectedItem ? 'Please select an item' : 'Please enter a valid quantity');
    }
    const q = Number(qty);
    const price = Number(selectedItem.price);

    // merge same item
    const idx = lines.findIndex(l => l.item_id === selectedItem.id);
    if (idx >= 0) {
      const updated = [...lines];
      const newQty = Number(updated[idx].qty) + q;
      updated[idx] = { ...updated[idx], qty: newQty, line_total: newQty * price };
      setLines(updated);
    } else {
      setLines([{ item_id: selectedItem.id, name: selectedItem.name, price, qty: q, line_total: q * price }, ...lines]);
    }

    // reset after add
    setSelectedItem(null);
    setQty('');
    setTouched(false);
  };

  const subtotal = useMemo(() => lines.reduce((s, l) => s + (Number(l.line_total) || 0), 0), [lines]);

  const saveBill = async () => {
    if (lines.length === 0) return Alert.alert('Add at least one line');
    try {
      const resp = await createBill(lines);
      setLines([]); setSelectedItem(null); setQty(''); setTouched(false);
      Alert.alert('Saved', `Bill #${resp.bill.id} total ₹ ${money(resp.bill.total)}`);
    } catch (e) { Alert.alert('Error', e.message); }
  };

  const clearAll = () => {
    setLines([]); setSelectedItem(null); setQty(''); setTouched(false);
  };

  const removeAt = (i) => setLines(prev => prev.filter((_, idx) => idx !== i));

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.card}>
        <Text style={styles.label}>Item</Text>
        <TouchableOpacity style={[styles.input, touched && !selectedItem && styles.inputError]} onPress={() => items.length ? setPickerOpen(true) : Alert.alert('No items', 'Add items in Items tab first')}>
          <Text style={{ color: selectedItem ? '#000' : '#888' }}>{selectedItem ? `${selectedItem.name} — ₹ ${money(selectedItem.price)}` : 'Tap to choose item'}</Text>
        </TouchableOpacity>

        <Text style={styles.label}>Quantity</Text>
        <TextInput placeholder="Enter Qty" value={qty} onChangeText={setQty}
          keyboardType={Platform.OS === 'ios' ? 'decimal-pad' : 'numeric'}
          style={[styles.input, touched && (!qty || Number(qty) <= 0) && styles.inputError]} />

        <TouchableOpacity style={[styles.primaryBtn, { marginTop: 6 }]} onPress={addLine}>
          <Text style={styles.btnText}>Add Item</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={lines}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={{ paddingVertical: 8 }}
        ListHeaderComponent={() => (
          lines.length ? (
            <View style={[styles.headerRow]}>
              <Text style={[styles.headCol, { flex: 2 }]}>Item</Text>
              <Text style={[styles.headCol, { textAlign: 'right' }]}>Qty</Text>
              <Text style={[styles.headCol, { textAlign: 'right' }]}>Price</Text>
              <Text style={[styles.headCol, { textAlign: 'right' }]}>Total</Text>
              <Text style={{ width: 52 }}></Text>
            </View>
          ) : null
        )}
        renderItem={({ item, index }) => (
          <View style={{ marginHorizontal: 4 }}>
            <LineRow item={item} onDelete={() => removeAt(index)} />
          </View>
        )}
        ListFooterComponent={() => (
          lines.length ? (
            <View style={{ marginTop: 8, paddingHorizontal: 4 }}>
              <View style={styles.rowBetween}>
                <Text style={{ fontSize: 18, fontWeight: '700' }}>Subtotal</Text>
                <Text style={{ fontSize: 18, fontWeight: '700' }}>₹ {money(subtotal)}</Text>
              </View>
              <View style={[styles.rowBetween, { marginTop: 8 }]}>
                <TouchableOpacity style={[styles.secondaryBtn, { flex: 1, marginRight: 8 }]} onPress={clearAll}>
                  <Text style={styles.btnText}>Clear All</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.primaryBtn, { flex: 1 }]} onPress={saveBill}>
                  <Text style={styles.btnText}>Save Bill</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : null
        )}
      />

      {/* Item Picker */}
      <Modal visible={pickerOpen} animationType="slide" transparent>
        <View style={styles.modalWrap}>
          <View style={[styles.modalCard, { maxHeight: '80%' }] }>
            <Text style={{ fontSize: 18, fontWeight: '800', marginBottom: 8 }}>Select Item</Text>
            <FlatList
              data={items}
              keyExtractor={(it) => String(it.id)}
              ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.itemRow} onPress={() => { setSelectedItem(item); setPickerOpen(false); }}>
                  <Text style={{ flex: 1, fontSize: 16, fontWeight: '700' }}>{item.name}</Text>
                  <Text style={{ fontSize: 14, color: '#555' }}>₹ {money(item.price)}</Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity style={[styles.secondaryBtn, { marginTop: 8 }]} onPress={() => setPickerOpen(false)}>
              <Text style={styles.btnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 4, marginTop: 4, marginBottom: 10, backgroundColor: '#fafafa', padding: 12, borderRadius: 10 },
  label: { marginBottom: 6, fontWeight: '700', fontSize: 16 },
  input: { borderWidth: 1, borderColor: '#bbb', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#fff', marginBottom: 8 },
  inputError: { borderColor: '#d32f2f' },
  primaryBtn: { backgroundColor: '#111', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, alignItems: 'center' },
  secondaryBtn: { backgroundColor: '#555', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700' },
  headerRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 12, backgroundColor: '#f6f6f6', borderRadius: 8, marginBottom: 8, marginHorizontal: 4 },
  headCol: { flex: 1, fontSize: 14, fontWeight: '600' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalWrap: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', padding: 16 },
  modalCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16 },
  itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 12, backgroundColor: '#fff', borderRadius: 8, elevation: 1, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
});
