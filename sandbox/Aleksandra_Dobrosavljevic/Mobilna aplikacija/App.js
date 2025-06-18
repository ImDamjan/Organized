import React, { useEffect, useState } from 'react';
import { FlatList, View, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, Card, Text, Provider as PaperProvider } from 'react-native-paper';
import * as api from './api/employees';

export default function App() {
  const [employees, setEmployees] = useState([]);
  const [name, setName] = useState('');
  const [position, setPosition] = useState('');

  // Učitavanje svih zaposlenih
  const loadEmployees = async () => {
    try {
      const data = await api.getAll();
      setEmployees(data);
    } catch (error) {
      Alert.alert('Greška', 'Neuspešno učitavanje zaposlenih.');
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const handleAdd = async () => {
    if (!name || !position) {
      Alert.alert('Greška', 'Ime i pozicija su obavezni.');
      return;
    }

    try {
      await api.create({ name, position });
      setName('');
      setPosition('');
      loadEmployees();
    } catch (error) {
      Alert.alert('Greška', 'Dodavanje nije uspelo.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.remove(id);
      loadEmployees();
    } catch (error) {
      Alert.alert('Greška', 'Brisanje nije uspelo.');
    }
  };

  const renderItem = ({ item }) => (
    <Card style={styles.card}>
      <Card.Title title={item.name} subtitle={item.position} />
      <Card.Actions>
        <Button onPress={() => handleDelete(item.id)} color="red">Obriši</Button>
      </Card.Actions>
    </Card>
  );

  return (
    <PaperProvider>
      <View style={styles.container}>
        <Text variant="titleLarge" style={styles.header}>Zaposleni</Text>

        <TextInput
          label="Ime"
          value={name}
          onChangeText={setName}
          style={styles.input}
        />
        <TextInput
          label="Pozicija"
          value={position}
          onChangeText={setPosition}
          style={styles.input}
        />

        <Button mode="contained" onPress={handleAdd} style={styles.button}>
          Dodaj zaposlenog
        </Button>

        <FlatList
          data={employees}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          style={styles.list}
        />
      </View>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    marginTop: 50,
  },
  header: {
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    marginBottom: 10,
  },
  button: {
    marginBottom: 20,
  },
  list: {
    marginTop: 10,
  },
  card: {
    marginBottom: 10,
  },
});
