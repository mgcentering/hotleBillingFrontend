import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { listBills, money } from '../api/client';

export default function SavedBillsScreen() {
  const [bills, setBills] = useState([]);

  useEffect(() => { (async ()=>{ const data = await listBills(); setBills(data); })(); }, []);

  return (
    <View style={{flex:1, padding:16}}>
      <FlatList
        data={bills}
        keyExtractor={b=>String(b.id)}
        renderItem={({item})=>(
          <View style={styles.card}>
            <Text style={styles.title}>Bill #{item.id}</Text>
            <Text>Total: ₹ {money(item.total)}</Text>
            <Text>Date: {new Date(item.created_at).toLocaleString()}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card:{backgroundColor:'#fff',padding:12,borderRadius:8,marginBottom:12,elevation:1},
  title:{fontSize:16,fontWeight:'700',marginBottom:4}
});
