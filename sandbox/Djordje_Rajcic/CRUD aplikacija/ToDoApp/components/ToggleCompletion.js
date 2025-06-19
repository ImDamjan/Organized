import axios from 'axios';

export default function ToggleCompletion(apiUrl, id, tasks, setTasks) {
  const task = tasks.find(task => task.id === id);
  if (!task) return;

  axios.put(`${apiUrl}/${id}`, { ...task, isCompleted: !task.isCompleted })
    .then(() => {
      setTasks(tasks.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t));
    })
    .catch(error => console.error('There was an error!', error));
}