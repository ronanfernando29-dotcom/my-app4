import { SafeAreaView, StyleSheet, Text, View, Pressable, TextInput, FlatList, ActivityIndicator, Modal} from 'react-native';
import { useState, useEffect } from 'react';
import { db } from './firebase/firebase';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc} from "firebase/firestore";
import Users from './components/Users';

export default function App() {
  const [title, setTitle] = useState('');
  const [users, setUsers] = useState([]);
  const [editTarget, setEditTarget] = useState(null);
  const [editText, setEditText] = useState('');

  // CREATE - Code adapted from  React Firebase Crud youtube tutorial video and Firebase Docs
  const addUsers = async () => {
  try {
    const ref = await addDoc(collection(db, "users"), { title: title.trim() });
    console.log("Document written with ID:", ref.id);
    setTitle("");
    await getUsers();   
  } catch (e) {
    console.error("Error adding document:", e);
  }
};
// Code adapted from  React Firebase Crud youtube tutorial video, OpenAI and Firebase Docs
// AI-assisted: The updateDoc usage below was drafted with ChatGPT (OpenAI, 2025)
// and then adapted/verified by Ronan Fernando.
  const startEdit = (item) => {
    setEditTarget(item);
    setEditText(item.title);
  };

  const saveEdit = async () => {
    const t = editText.trim();
    if (!t || !editTarget) return;
    try {
      await updateDoc(doc(db, "users", editTarget.id), { title: t });
      setEditTarget(null);
      setEditText("");
      await getUsers(); // refresh after update
    } catch (e) {
      console.error("Error updating document:", e);
    }
  };
// READ - Code adapted from  React Firebase Crud youtube tutorial video and Firebase Docs
 const getUsers = async () => {
  const snap = await getDocs(collection(db, "users"));
  const arr = [];
  snap.forEach((d) => {
    arr.push({ id: d.id, ...(d.data() || {}) });
  });
  setUsers(arr);        
};

  useEffect(() => {
    getUsers();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        {/* App Header */}
        <Text style={styles.headerText}>Users</Text>
      </View>
      {/* flatlist of users */ }
      {users.length > 0 ? (
      <FlatList
      data={users}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Users 
            id={item.id}
            title={item.title} 
            onEdit={() => startEdit(item)}
            getUsers={getUsers} />
          )}
          contentContainerStyle={{ paddingTop: 8, paddingBottom: 80 }}
        />
      ) : (
        <ActivityIndicator/>
      )}

      {/* Input Field to Add New User */}
      <TextInput 
        placeholder="Add new user" 
        style={styles.input} 
        value={title} 
        onChangeText={(text) => setTitle(text)}
        onSubmitEditing={addUsers}/>

      {/* Enter button */}
      <Pressable onPress={addUsers} style={{ padding: 12, alignSelf: "center" }}>
        <Text>Add</Text>
      </Pressable>

      {/* Edit modal */}
      <Modal visible={!!editTarget} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit name</Text>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    width: '90%',
    alignSelf: 'center',
    padding: 10,
    justifyContent: 'space-between',
    borderRadius: 10,},
  headerText: {
    fontSize: 30,
    fontWeight: '500',
    flex: 1,
  },
  input: {
    backgroundColor: 'lightgray',
    padding : 10,
    fontSize: 17,
    width: '90%',
    alignSelf: 'center',
    borderRadius: 10,
    marginTop: 'auto',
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
