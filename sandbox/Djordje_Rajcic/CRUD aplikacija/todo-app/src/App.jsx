import React, { useState, useEffect } from 'react';
import axios from 'axios';

import './App.css';

import AddTask from './AddTask';
import DeleteTask from './DeleteTask';
import ToggleCompletion from './ToggleCompletion';


const apiUrl = 'http://localhost:5239/api/todo';

function App () {
  const [tasks, setTasks] = useState([]);
  const [taskName, setTaskName] = useState('');


  useEffect(() => {
    axios.get(apiUrl)
      .then(response => setTasks(response.data))
      .catch(error => console.error('There was an error!', error));
  }, []);



  return (
    <div className="App">
      <h1>To-Do List</h1>
      <input 
        type="text" 
        value={taskName} 
        onChange={(e) => setTaskName(e.target.value)} 
        placeholder="Enter task" 
      />
      <button onClick={() =>AddTask(apiUrl,taskName,tasks,setTasks,setTaskName)}>Add Task</button>
      <ul>
        {tasks.map(task => (
          <li key={task.id}>
            <input 
              type="checkbox" 
              checked={task.isCompleted} 
              onChange={() => ToggleCompletion(apiUrl,task.id,tasks,setTasks)} 
            />
            {task.taskName}
            <button onClick={() => DeleteTask(apiUrl,task.id,tasks,setTasks)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default App;