import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, ScrollView, StyleSheet, Alert } from 'react-native';

// Tip za zaposlenog
type Employee = {
  id: string;
  name: string;
  email: string;
  phone: string;
  salary: number;
};

export default function HomeScreen() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [salary, setSalary] = useState('');

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const API_URL = 'http://192.168.1.6:5143/api/employees';

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = () => {
    fetch(API_URL)
      .then(res => res.json())
      .then(data => {
        setEmployees(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setSalary('');
    setIsEditing(false);
    setEditingId(null);
  };

const handleSubmit = () => {
  // Osnovna validacija da ne šaljemo prazna polja
  if (!name.trim() || !email.trim() || !phone.trim() || !salary.trim()) {
    Alert.alert('Greška', 'Molimo popunite sva polja!');
    return;
  }

  // Kreiramo objekat za slanje
  const employeeData = {
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    salary: Number(salary),
  };

  if (isEditing && editingId) {
    // Update postojećeg zaposlenog
    fetch(`${API_URL}/${editingId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(employeeData),
    })
      .then(res => {
        if (!res.ok) {
          throw new Error(`Greška pri izmeni zaposlenog: ${res.status}`);
        }
        return res.json();
      })
      .then(updatedEmployee => {
        setEmployees(prev =>
          prev.map(emp => (emp.id === editingId ? updatedEmployee : emp))
        );
        resetForm();
      })
      .catch(error => {
        Alert.alert('Greška', error.message);
      });
  } else {
    // Dodavanje novog zaposlenog
    fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(employeeData),
    })
      .then(res => {
        if (!res.ok) {
          throw new Error(`Greška pri dodavanju zaposlenog: ${res.status}`);
        }
        return res.json();
      })
      .then(newEmployee => {
        setEmployees(prev => [...prev, newEmployee]);
        resetForm();
      })
      .catch(error => {
        Alert.alert('Greška', error.message);
      });
  }
};



  const startEditing = (emp: Employee) => {
    setIsEditing(true);
    setEditingId(emp.id);
    setName(emp.name);
    setEmail(emp.email);
    setPhone(emp.phone);
    setSalary(String(emp.salary));
  };

  const handleDelete = (id: string) => {
    Alert.alert('Potvrda', 'Da li želite da obrišete zaposlenog?', [
      { text: 'Otkaži', style: 'cancel' },
      {
        text: 'Obriši',
        style: 'destructive',
        onPress: () => {
          fetch(`${API_URL}/${id}`, { method: 'DELETE' }).then(() => {
            setEmployees(prev => prev.filter(emp => emp.id !== id));
          });
        },
      },
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Zaposleni</Text>

      {loading ? (
        <Text>Učitavanje...</Text>
      ) : (
        employees.map(emp => (
          <View key={emp.id} style={styles.employeeCard}>
            <Text style={styles.name}>{emp.name}</Text>
            <Text>{emp.email}</Text>
            <Text>{emp.phone}</Text>
            <Text>Plata: {emp.salary} RSD</Text>
            <View style={styles.buttonRow}>
              <Button title="Izmeni" onPress={() => startEditing(emp)} />
              <Button title="Obriši" onPress={() => handleDelete(emp.id)} color="red" />
            </View>
          </View>
        ))
      )}

      <Text style={styles.title}>{isEditing ? 'Izmena' : 'Dodavanje'} zaposlenog</Text>

      <TextInput
        placeholder="Ime"
        style={styles.input}
        value={name}
        onChangeText={setName}
      />
      <TextInput
        placeholder="Email"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        placeholder="Telefon"
        style={styles.input}
        value={phone}
        onChangeText={setPhone}
      />
      <TextInput
        placeholder="Plata"
        style={styles.input}
        value={salary}
        onChangeText={setSalary}
        keyboardType="numeric"
      />

      <Button title={isEditing ? 'Sačuvaj izmene' : 'Dodaj zaposlenog'} onPress={handleSubmit} />

      {isEditing && (
        <View style={{ marginTop: 10 }}>
          <Button title="Otkaži" onPress={resetForm} color="gray" />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginVertical: 10,
  },
  employeeCard: {
    marginBottom: 15,
    padding: 10,
    borderRadius: 6,
    backgroundColor: '#f2f2f2',
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  input: {
    borderColor: '#ccc',
    borderWidth: 1,
    padding: 10,
    marginVertical: 6,
    borderRadius: 4,
  },
});
