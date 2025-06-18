import React from "react";

const UserList = ({ users, onDelete, onEdit }) => {
  return (
    <div className="card" style={{ flex: 2 }}>
      <h2>Lista korisnika</h2>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {users.map((user) => (
          <li
            key={user.id}
            style={{
              padding: "10px",
              marginBottom: "0.5rem",
              background: "#ecf0f1",
              borderRadius: "8px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>{user.name}</span>
            <div>
              <button
                style={{ marginRight: "10px" }}
                onClick={() => onEdit(user)}
              >
                Izmeni
              </button>
              <button onClick={() => onDelete(user.id)}>Obriši</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default UserList;
