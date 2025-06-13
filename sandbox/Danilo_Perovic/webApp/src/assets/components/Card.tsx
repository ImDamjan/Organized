import { useState } from "react";

export default function Card({ title, content, onDelete, onSave }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(content);

  const handleSave = () => {
    onSave(editedContent);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedContent(content);
    setIsEditing(false);
  };

  return (
    <div
      style={{
        background: "#ffffff",
        borderRadius: "12px",
        padding: "20px",
        margin: "10px",
        width: "300px",
        height: "200px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        color: "#000000",
      }}
    >
      <h2 style={{ margin: "0 0 8px 0" }}>{title}</h2>

      {isEditing ? (
        <textarea
          value={editedContent}
          onChange={(e) => setEditedContent(e.target.value)}
          style={{
            flexGrow: 1,
            resize: "none",
            padding: "8px",
            borderRadius: "6px",
            border: "1px solid #ccc",
            fontSize: "14px",
            marginBottom: "10px",
          }}
        />
      ) : (
        <p style={{ flexGrow: 1, margin: "0 0 10px 0" }}>{content}</p>
      )}

      <div style={{ display: "flex", justifyContent: "space-between" }}>
        {isEditing ? (
          <>
            <button onClick={handleSave} style={saveButtonStyle}>
              Save
            </button>
            <button onClick={handleCancel} style={cancelButtonStyle}>
              Cancel
            </button>
          </>
        ) : (
          <>
            <button onClick={() => setIsEditing(true)} style={editButtonStyle}>
              Edit
            </button>
            <button onClick={onDelete} style={deleteButtonStyle}>
              Delete
            </button>
          </>
        )}
      </div>
    </div>
  );
}

const baseButton = {
  border: "none",
  color: "white",
  padding: "6px 12px",
  borderRadius: "6px",
  cursor: "pointer",
};

const editButtonStyle = {
  ...baseButton,
  backgroundColor: "#3b82f6",
};

const deleteButtonStyle = {
  ...baseButton,
  backgroundColor: "#ef4444",
};

const saveButtonStyle = {
  ...baseButton,
  backgroundColor: "#10b981",
};

const cancelButtonStyle = {
  ...baseButton,
  backgroundColor: "#6b7280",
};
