import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import CustomCheckBox from './components/CustomCheckBox';
import axios from 'axios';

import AddTask from './components/AddTask';
import DeleteTask from './components/DeleteTask';
import ToggleCompletion from './components/ToggleCompletion';

const apiUrl = 'http://192.168.1.5:5239/api/todo';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [taskName, setTaskName] = useState('');

  useEffect(() => {
    axios.get(apiUrl)
      .then(response => setTasks(response.data))
      .catch(error => console.error('There was an error!', error));
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.li}>
      <View style={styles.taskLeft}>
        <CustomCheckBox
          value={item.isCompleted}
          onValueChange={() => ToggleCompletion(apiUrl, item.id, tasks, setTasks)}
          tintColors={{ true: '#007bff', false: '#ccc' }}
          style={{ marginRight: 10 }}
        />
        <Text style={[styles.taskText, item.isCompleted && styles.completed]}>
          {item.taskName}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => DeleteTask(apiUrl, item.id, tasks, setTasks)}
      >
        <Text style={styles.deleteButtonText}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.body}>
      <View style={styles.app}>
        <Text style={styles.title}>To-Do List</Text>
        <TextInput
          style={styles.input}
          value={taskName}
          onChangeText={setTaskName}
          placeholder="Enter task"
          placeholderTextColor="grey"
        />
        <TouchableOpacity
          style={styles.button}
          onPress={() => AddTask(apiUrl, taskName, tasks, setTasks, setTaskName)}
        >
          <Text style={styles.buttonText}>Add Task</Text>
        </TouchableOpacity>
        <FlatList
          data={tasks}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          style={styles.ul}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    backgroundColor: '#e9ecef',
    justifyContent: 'center',
    alignItems: 'center',
  },
  app: {
    width: '100%',
    maxWidth: 500,
    padding: 30,
    borderRadius: 12,
    backgroundColor: '#f9f9f9',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
    textAlign: 'center',
  },
  title: {
    fontSize: 28,
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    width: '100%',
    padding: 10,
    fontSize: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    marginBottom: 10,
    backgroundColor: 'white',
    color: 'grey',
  },
  button: {
    backgroundColor: '#007bff',
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
  },
  ul: {
    marginTop: 20,
  },
  li: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  taskLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  taskText: {
    color: 'black',
    flexShrink: 1,
  },
  completed: {
    textDecorationLine: 'line-through',
    color: '#888',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 10,
  },
  deleteButtonText: {
    color: 'white',
  },
});
