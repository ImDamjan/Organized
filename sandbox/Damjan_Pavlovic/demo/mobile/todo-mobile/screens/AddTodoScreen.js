import React, { useState } from 'react';
import { View, TextInput, Button, StyleSheet, Alert } from 'react-native';
import api from '../services/api';

export default function AddTodoScreen({ navigation }) {
  const [title, setTitle] = useState('');

  const handleAdd = async () => {
    if (!title.trim()) {
      Alert.alert('Greška', 'Unos ne može biti prazan.');
      return;
    }
    try {
      await api.post('/todos', { title });
      navigation.goBack();
    } catch (err) {
      console.error(err);
      Alert.alert('Greška', 'Dodavanje nije uspelo.');
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Unesi zadatak"
        value={title}
        onChangeText={setTitle}
      />
      <Button title="Dodaj" onPress={handleAdd} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  input: {
    borderBottomWidth: 1,
    marginBottom: 20,
    fontSize: 18,
  },
});