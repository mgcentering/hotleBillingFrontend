import React, { useState } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import ItemsScreen from './src/screens/ItemsScreen';
import BillingScreen from './src/screens/BillingScreen';
import SavedBillsScreen from './src/screens/SavedBillsScreen';

export default function App() {
  const [tab, setTab] = useState('Items');
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <View style={{ flex: 1, padding: 16 }}>
        <Text style={styles.title}>Hotel Billing</Text>
        <View style={styles.tabsRow}>
          {['Items','Billing','Saved Bills'].map(t => (
            <TouchableOpacity key={t} onPress={()=>setTab(t)} style={[styles.tabBtn, tab===t && styles.tabBtnActive]}>
              <Text style={[styles.tabTxt, tab===t && styles.tabTxtActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {tab === 'Items' ? <ItemsScreen /> : tab==='Billing' ? <BillingScreen /> : <SavedBillsScreen />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', textAlign: 'center', marginBottom: 8 },
  tabsRow: { flexDirection: 'row', marginBottom: 12, backgroundColor: '#eee', borderRadius: 8, padding: 4 },
  tabBtn: { flex: 1, paddingVertical: 10, borderRadius: 6, alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#111' },
  tabTxt: { fontWeight: '600' },
  tabTxtActive: { color: '#fff' },
});
