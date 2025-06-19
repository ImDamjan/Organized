import axios from 'axios';

export default function DeleteTask(apiUrl, id, tasks, setTasks) {
  axios.delete(`${apiUrl}/${id}`)
    .then(() => setTasks(tasks.filter(task => task.id !== id)))
    .catch(error => console.error('There was an error!', error));
}