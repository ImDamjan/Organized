import axios from "axios";
  
  
  function ToggleCompletion (apiUrl,id, tasks,setTasks) {
    const task = tasks.find(task => task.id === id);
    axios.put(`${apiUrl}/${id}`, { ...task, isCompleted: !task.isCompleted })
      .then(() => setTasks(tasks.map(t => (t.id === id ? { ...t, isCompleted: !t.isCompleted } : t))))
      .catch(error => console.error('There was an error!', error));
  }


  export default ToggleCompletion;