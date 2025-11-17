import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {  MaterialIcons, Feather, Entypo } from '@expo/vector-icons';

// Props:
// mode: "result" (search result) | "saved" (already saved)
// id, title, subtitle
// onSave?  onEdit?  onDelete?
const FoodLog = (props) => {
  return (
    <View style={styles.container}>
        {/* Food Icon */}
      <MaterialIcons name="fastfood" size={24} color="black" />

      {/* Text */}
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={styles.title}>{props.title}</Text>
        {!!props.subtitle && <Text style={{ fontSize: 14, color: "#333" }}>{props.subtitle}</Text>}
      </View>

      {/* Actions */}
      {props.mode === "result" ? (
        // Search result row: ONLY a Save button (Entypo save icon)
        <Pressable onPress={props.onSave} hitSlop={8} accessibilityLabel="Save food">
          <Entypo name="save" size={24} color="black" />
        </Pressable>
      ) : (
        // Saved row: Delete + Edit buttons
        <>
          <Pressable onPress={props.onDelete} hitSlop={8} style={{ marginRight: 10 }}>
            <MaterialIcons name="delete" size={24} color="black" />
          </Pressable>
          <Pressable onPress={props.onEdit} hitSlop={8}>
            <Feather name="edit" size={24} color="black" />
          </Pressable>
        </>
      )}
    </View>
  );
};

export default FoodLog;

const styles = StyleSheet.create({
  // copied from your Users.js for identical style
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
    fontSize: 17,
    fontWeight: '500',
  },
});
