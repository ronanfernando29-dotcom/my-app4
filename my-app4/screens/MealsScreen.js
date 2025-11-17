import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, FlatList, ActivityIndicator, StyleSheet, Modal, Image } from "react-native";
import { db } from "../firebase/firebase";
import {
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc, serverTimestamp
} from "firebase/firestore";
import { searchFoods } from "../library/off"; // change to "../lib/off" if needed
import FoodLog from "../components/FoodLog";

export default function MealsScreen() {
  // Search
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false); // <-- NEW

  // Saved logs (CRUD)
  const [logs, setLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(true);

  // Edit modal
  const [editTarget, setEditTarget] = useState(null);
  const [editText, setEditText] = useState("");

  async function loadLogs() {
    setLoadingLogs(true);
    const snap = await getDocs(collection(db, "mealLogs"));
    const arr = snap.docs.map(d => ({ id: d.id, ...(d.data() || {}) }));
    setLogs(arr);
    setLoadingLogs(false);
  }

  useEffect(() => { loadLogs(); }, []);

  async function onSearch() {
    if (!q.trim()) return;
    setLoadingSearch(true);
    const items = await searchFoods(q.trim());
    setResults(items);
    setLoadingSearch(false);
    setSearchOpen(true); // <-- open results
  }

  function closeSearch() {            // <-- NEW
    setSearchOpen(false);
    setResults([]);
    setQ("");
  }

  async function addFood(item) {
    await addDoc(collection(db, "mealLogs"), {
      userId: "demo",
      mealType: "breakfast",
      addedAt: serverTimestamp(),
      name: item.name,
      brand: item.brand || "",
    });
    await loadLogs();
    closeSearch(); // <-- auto-close after saving
  }

  function startEdit(item) {
    setEditTarget(item);
    setEditText(item.name || "");
  }

  async function saveEdit() {
    const t = editText.trim();
    if (!t || !editTarget) return;
    await updateDoc(doc(db, "mealLogs", editTarget.id), { name: t });
    setEditTarget(null);
    setEditText("");
    await loadLogs();
  }

  async function removeLog(id) {
    await deleteDoc(doc(db, "mealLogs", id));
    await loadLogs();
  }

  return (
    <View style={{ flex: 1, paddingTop: 50 }}>
      {/* Header */}
    <View style={styles.header}>
    <View style={styles.headerRow}>
    <Image
      source={require("../assets/eatbudlogo.png")}
      style={{ width: 40, height: 40, marginRight: 10 }}
      resizeMode="contain"
    />
    <Text style={styles.headerText}>EatBud</Text>
    </View>
    </View>


      {/* Search UI */}
      <View style={{ paddingHorizontal: 16 }}>
        <TextInput
          placeholder="Search foods (e.g. corn flakes)"
          value={q}
          onChangeText={setQ}
          onSubmitEditing={onSearch}
          style={styles.input}
          returnKeyType="search"
        />
        <View style={{ flexDirection: "row", justifyContent: "center", gap: 16 }}>
          <Pressable onPress={onSearch} style={{ padding: 12 }}>
            <Text>Add</Text>
          </Pressable>
          {searchOpen && (
            <Pressable onPress={closeSearch} style={{ padding: 12 }}>
              <Text>Close search</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Search results (only shown when searchOpen) */}
      {searchOpen ? (
        loadingSearch ? (
          <ActivityIndicator style={{ marginTop: 8 }} />
        ) : (
          <FlatList
            data={results}
            keyExtractor={(x) => x.id}
            renderItem={({ item }) => (
              <FoodLog
                mode="result"
                id={item.id}
                title={item.name}
                subtitle={item.brand}
                onSave={() => addFood(item)}
              />
            )}
          />
        )
      ) : null}

      {/* Saved logs header */}
      <Text style={[styles.headerText, { paddingHorizontal: 16, marginTop: 250 }]}>Saved</Text>

      {/* Saved logs list */}
      {loadingLogs ? (
        <ActivityIndicator />
      ) : (
        <FlatList
          data={logs}
          keyExtractor={(x) => x.id}
          contentContainerStyle={{ paddingBottom: 100 }}
          renderItem={({ item }) => (
            <FoodLog
              mode="saved"
              id={item.id}
              title={item.name}
              subtitle={item.brand}
              onEdit={() => startEdit(item)}
              onDelete={() => removeLog(item.id)}
            />
          )}
          ItemSeparatorComponent={() => null}
          ListEmptyComponent={
            <Text style={{ textAlign: "center", marginTop: 8 }}>
              No logs yet. Search above and tap save.
            </Text>
          }
        />
      )}

      {/* Edit modal (same style as your Users modal) */}
      <Modal visible={!!editTarget} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit food name</Text>
            <TextInput
              value={editText}
              onChangeText={setEditText}
              style={styles.modalInput}
              autoFocus
              onSubmitEditing={saveEdit}
              returnKeyType="done"
            />
            <View style={styles.modalActions}>
              <Pressable onPress={() => setEditTarget(null)} style={styles.btnGhost}>
                <Text>Cancel</Text>
              </Pressable>
              <Pressable onPress={saveEdit} style={styles.btnPrimary}>
                <Text style={{ color: "#fff", fontWeight: "600" }}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}


const styles = StyleSheet.create({
    header: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 10,
    },

    headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingTop: 25,
    marginLeft: 16,
    },

  headerText: {
    fontSize: 30,
    fontWeight: '500',
    flex: 1,
  },
  input: {
    backgroundColor: 'lightgray',
    padding: 10,
    fontSize: 17,
    width: '90%',
    alignSelf: 'center',
    borderRadius: 10,
    marginTop: 10,
  },
  // modal styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCard: {
    width: '88%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44,
    marginTop: 6,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 12,
  },
  btnGhost: { paddingVertical: 10, paddingHorizontal: 12 },
  btnPrimary: {
    backgroundColor: '#111',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
});
