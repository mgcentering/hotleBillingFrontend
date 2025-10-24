import AsyncStorage from '@react-native-async-storage/async-storage';

const ITEMS_KEY = 'hb_items_v1';
const BILLS_KEY = 'hb_bills_v1';

export async function listItems() {
  const data = await AsyncStorage.getItem(ITEMS_KEY);
  return data ? JSON.parse(data) : [];
}
export async function createItem(item) {
  const items = await listItems();
  const id = items.length ? Math.max(...items.map(i=>i.id)) + 1 : 1;
  const newItems = [{...item,id}, ...items];
  await AsyncStorage.setItem(ITEMS_KEY, JSON.stringify(newItems));
}
export async function updateItem(id, payload) {
  const items = await listItems();
  const upd = items.map(i => i.id === id ? {...i, ...payload} : i);
  await AsyncStorage.setItem(ITEMS_KEY, JSON.stringify(upd));
}
export async function deleteItem(id) {
  const items = await listItems();
  const targetId = Number(id);
  const upd = items.filter(i => Number(i.id) !== targetId);
  await AsyncStorage.setItem(ITEMS_KEY, JSON.stringify(upd));
  return true;
}
export async function listBills() {
  const data = await AsyncStorage.getItem(BILLS_KEY);
  return data ? JSON.parse(data) : [];
}
export async function createBill(lines) {
  const bills = await listBills();
  const id = bills.length ? Math.max(...bills.map(b=>b.id)) + 1 : 1;
  const subtotal = lines.reduce((s,l)=> s + (Number(l.line_total)||0), 0);
  const bill = { id, subtotal, discount:0, tax:0, total: subtotal, lines, created_at: new Date().toISOString() };
  const newBills = [bill, ...bills];
  await AsyncStorage.setItem(BILLS_KEY, JSON.stringify(newBills));
  return { bill };
}
export const money = (n) => (isNaN(n) ? '0.00' : Number(n).toFixed(2));
