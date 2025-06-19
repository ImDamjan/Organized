import axios from 'axios';

export default function AddTask(apiUrl, taskName, tasks, setTasks, setTaskName) {
  if (taskName.trim()) {
    axios.post(apiUrl, { taskName, isCompleted: false })
      .then(response => setTasks([...tasks, response.data]))
      .catch(error => console.error('There was an error!', error));
  }
  setTaskName('');
}