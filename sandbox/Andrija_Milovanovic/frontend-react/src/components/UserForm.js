import React, { useState, useEffect } from "react";

const UserForm = ({ onSubmit, editingUser }) => {
  const [name, setName] = useState("");

  useEffect(() => {
    if (editingUser) setName(editingUser.name);
  }, [editingUser]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({ name });
    setName("");
  };

  return (
    <div className="card" style={{ flex: 1 }}>
      <h2>{editingUser ? "Izmeni korisnika" : "Dodaj korisnika"}</h2>
      <form onSubmit={handleSubmit}>
        <input
          style={{ padding: "10px", width: "100%", marginBottom: "1rem" }}
          placeholder="Unesi ime"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button
          style={{
            backgroundColor: "#2ecc71",
            color: "white",
            padding: "10px 20px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}
          type="submit"
        >
          {editingUser ? "Sačuvaj" : "Dodaj"}
        </button>
      </form>
    </div>
  );
};

export default UserForm;
