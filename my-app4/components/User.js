import { Pressable, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { Ionicons, MaterialIcons, Feather } from '@expo/vector-icons';
import { db } from '../firebase/firebase';
import { doc, deleteDoc } from "firebase/firestore";    

// User object
/*
    1. id
    2. title
    4. onEdit
*/

// CREATE - Code adapted from  React Firebase Crud youtube tutorial video and Firebase Docs
const Users = (props) => {
    const deleteUser = async() => {
    await deleteDoc(doc(db, "users", props.id));
    props.getUsers(); // refresh after delete
    };
    
    return (
        <View style={styles.container}>
            {/* User Icon */}
            <Ionicons name="person-circle" size={24} color="black" />
            {/* User Name */}
            <Text style={styles.title}>{props.title}</Text>
            {/* Delete Button */}
            <Pressable onPress={deleteUser} hitSlop={8} style={{ marginRight: 10 }}>
                <MaterialIcons name="delete" size={24} color="black" />
            </Pressable>
            {/* Edit Button */}
            <Pressable onPress={props.onEdit} hitSlop={8}>
                <Feather name="edit" size={24} color="black" /> 
            </Pressable>
        </View>
    );
};





export default Users;

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        backgroundColor: 'lightblue',
        justifyContent: 'space-between',
        padding: 10,
        alignItems: 'center',
        width: '90%',
        alignSelf: 'center',
        borderRadius: 10,
        marginVertical: 10,  
    },
    title: {
        flex: 1,
        marginLeft: 10,
        fontSize: 17,
        fontWeight: '500',
    }});

