import React, { useState, useEffect } from "react";
import "./App.css";
import UserForm from "./components/UserForm";
import UserList from "./components/UserList";
import {
  getUsers,
  addUser,
  deleteUser,
  updateUser,
} from "./services/userService";

function App() {
  const [users, setUsers] = useState([]);
  const [editingUser, setEditingUser] = useState(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    const response = await getUsers();
    setUsers(response.data);
  };

  const handleAddOrEdit = async (user) => {
    if (editingUser) {
      await updateUser(editingUser.id, user);
      setEditingUser(null);
    } else {
      await addUser(user);
    }
    loadUsers();
  };

  const handleDelete = async (id) => {
    await deleteUser(id);
    loadUsers();
  };

  return (
    <div className="container">
      <UserForm onSubmit={handleAddOrEdit} editingUser={editingUser} />
      <UserList
        users={users}
        onDelete={handleDelete}
        onEdit={(user) => setEditingUser(user)}
      />
    </div>
  );
}

export default App;
